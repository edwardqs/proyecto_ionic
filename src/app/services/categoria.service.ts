import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Categoria } from '../interfaces/categoria.interface';

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {
  private apiUrl = 'http://localhost:8000/api/categorias';

  constructor(private http: HttpClient) { }

  // GET /api/categorias
  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  // GET /api/categorias/{id}
  getCategoria(id: number): Observable<Categoria> {
    return this.http.get<Categoria>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  // GET /api/categorias/{id}/productos
  getCategoriaConProductos(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/productos`)
      .pipe(catchError(this.handleError));
  }

  // POST /api/categorias
  createCategoria(categoria: Omit<Categoria, 'idcategoria'>): Observable<Categoria> {
    return this.http.post<Categoria>(this.apiUrl, categoria)
      .pipe(catchError(this.handleError));
  }

  // PUT /api/categorias/{id}
  updateCategoria(id: number, categoria: Partial<Categoria>): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.apiUrl}/${id}`, categoria)
      .pipe(catchError(this.handleError));
  }

  // DELETE /api/categorias/{id}
  deleteCategoria(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      errorMessage = `Código de error: ${error.status}\nMensaje: ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }
    }
    
    return throwError(() => errorMessage);
  }
}