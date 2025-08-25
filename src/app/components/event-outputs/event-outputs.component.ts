import { Component, OnInit } from '@angular/core';
import { OutputService } from '../../services/output.service';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../shared/header/header.component';
import { FooterComponent } from '../shared/footer/footer.component';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-event-outputs',
  standalone:true,
  imports:[FormsModule,CommonModule,HeaderComponent,FooterComponent],
  templateUrl: './event-outputs.component.html',
  styleUrls: ['./event-outputs.component.css']
})
export class EventOutputsComponent implements OnInit {
  eventId!: number;
  outputs: any[] = [];
  categories: any[] = [];
  searchText: string = '';
  sortField: string = 'created_at';
  sortDirection: string = 'desc';
  selectedCategory: string = '';
  filteredOutputs: any[] = [];
  newOutput: any = {
    OutputDetails: '',
    categories: []
  };
  selectedFile: File | null = null;

  constructor(
    private outputService: OutputService,
    private route: ActivatedRoute,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.eventId = +this.route.snapshot.params['id'];
    this.loadOutputs();
    this.loadCategories();
  }

   loadOutputs(): void {
    this.outputService.getOutputs(this.eventId).subscribe({
      next: (response) => {
        this.outputs = response.data;
        this.filteredOutputs = [...this.outputs];
      },
      error: (error) => {
        console.error('Error loading outputs:', error);
      }
    });
  }

  applyFilters(): void {
    this.filteredOutputs = this.outputs.filter(output => {
      const matchesSearch = this.searchText === '' || 
        output.OutputDetails.toLowerCase().includes(this.searchText.toLowerCase()) ||
        output.categories.some((cat: any) => 
          cat.CategoryName.toLowerCase().includes(this.searchText.toLowerCase())
        );
      
      const matchesCategory = this.selectedCategory === '' || 
        output.categories.some((cat: any) => cat.CategoryID.toString() === this.selectedCategory);
      
      return matchesSearch && matchesCategory;
    });

    this.sortOutputs();
  }

  sortOutputs(): void {
    this.filteredOutputs.sort((a, b) => {
      let valueA, valueB;
      
      if (this.sortField === 'created_at') {
        valueA = new Date(a.created_at).getTime();
        valueB = new Date(b.created_at).getTime();
      } else {
        valueA = a[this.sortField].toLowerCase();
        valueB = b[this.sortField].toLowerCase();
      }
      
      return this.sortDirection === 'asc' ? 
        (valueA > valueB ? 1 : -1) : 
        (valueA < valueB ? 1 : -1);
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

   getFileUrl(filePath: string): string {
    return `http://localhost:8000/storage/${filePath}`;
}

downloadFile(filePath: string, fileName: string): void {
    const filename = filePath.split('/').pop();
    const url = `http://localhost:8000/download-output/${filename}`;
    
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

  loadCategories(): void {
    this.outputService.getCategories().subscribe({
      next: (response) => {
        this.categories = response.data;
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
  }

  toggleCategory(categoryId: number): void {
    const index = this.newOutput.categories.indexOf(categoryId);
    if (index === -1) {
      this.newOutput.categories.push(categoryId);
    } else {
      this.newOutput.categories.splice(index, 1);
    }
  }

  isCategorySelected(categoryId: number): boolean {
    return this.newOutput.categories.includes(categoryId);
  }

  onSubmit(): void {
    const formData = new FormData();
    formData.append('EventID', this.eventId.toString());
    formData.append('OutputDetails', this.newOutput.OutputDetails);
    this.newOutput.categories.forEach((catId: number) => {
      formData.append('categories[]', catId.toString());
    });
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.outputService.addOutput(formData).subscribe({
      next: (response) => {
        this.loadOutputs();
        this.newOutput = { OutputDetails: '', categories: [] };
        this.selectedFile = null;
      },
      error: (error) => {
        console.error('Error adding output:', error);
      }
    });
  }
}
