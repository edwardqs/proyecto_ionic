import { Categoria } from './categoria.interface';

export interface Producto {
  idproducto: number;
  descripcion: string; // max 40 chars
  idcategoria: number;
  precio: number;
  cantidad: number;
  estado: number; // 0|1
  categoria?: Categoria;
}