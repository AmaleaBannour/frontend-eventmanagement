import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const token = isPlatformBrowser(platformId) ? localStorage.getItem('auth_token') : null;

  // إذا كان الطلب إلى نقطة لا تحتاج مصادقة، اتركه يمر
  if (req.url.includes('/public/') || req.url.includes('/login')) {
    return next(req);
  }

  if (!token) {
    // إذا كان هناك صفحة حاليًا، لا تعرض تنبيه
    if (!router.url.includes('/login')) {
      router.navigate(['/login']);
    }
    return next(req);
  }

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  return next(authReq).pipe(
    catchError((error) => {
      if (error.status === 401 && !router.url.includes('/login')) {
        if (isPlatformBrowser(platformId)) {
          localStorage.removeItem('auth_token');
        }
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
