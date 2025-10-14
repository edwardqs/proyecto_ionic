import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  refreshOutline, 
  eyeOutline, 
  createOutline, 
  trashOutline, 
  add, 
  cubeOutline 
} from 'ionicons/icons';

import { ProductoService } from '../../../services/producto.service';
import { CategoriaService } from '../../../services/categoria.service';
import { Producto } from '../../../interfaces/producto.interface';
import { Categoria } from '../../../interfaces/categoria.interface';

@Component({
  selector: 'app-producto-list',
  templateUrl: './producto-list.page.html',
  styleUrls: ['./producto-list.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ProductoListPage implements OnInit {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  categorias: Categoria[] = [];
  loading = false;
  searchTerm = '';
  filtroEstado = 'todos';
  filtroCategoria = '';

  constructor(
    private productoService: ProductoService,
    private categoriaService: CategoriaService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    addIcons({
      refreshOutline,
      eyeOutline,
      createOutline,
      trashOutline,
      add,
      cubeOutline
    });
  }

  ngOnInit() {
    this.cargarDatos();
  }

  async cargarDatos() {
    this.loading = true;
    try {
      // Cargar productos y categorías en paralelo
      const [productos, categorias] = await Promise.all([
        this.productoService.getProductos().toPromise(),
        this.categoriaService.getCategorias().toPromise()
      ]);
      
      this.productos = productos || [];
      this.categorias = categorias || [];
      this.aplicarFiltros();
    } catch (error) {
      console.error('Error al cargar datos:', error);
      this.presentToast('Error al cargar los datos', 'danger');
    } finally {
      this.loading = false;
    }
  }

  async refreshProductos() {
    await this.cargarDatos();
    this.presentToast('Productos actualizados', 'success');
  }

  handleSearch(event: any) {
    this.searchTerm = event.target.value;
    this.aplicarFiltros();
  }

  filtrarPorEstado(event: any) {
    this.filtroEstado = event.detail.value;
    this.aplicarFiltros();
  }

  filtrarPorCategoria(event: any) {
    this.filtroCategoria = event.detail.value;
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    let productosFiltrados = [...this.productos];

    // Filtro por búsqueda
    if (this.searchTerm.trim()) {
      const termino = this.searchTerm.toLowerCase().trim();
      productosFiltrados = productosFiltrados.filter(producto =>
        producto.descripcion.toLowerCase().includes(termino) ||
        producto.categoria?.descripcion.toLowerCase().includes(termino)
      );
    }

    // Filtro por estado
    if (this.filtroEstado !== 'todos') {
      const estado = parseInt(this.filtroEstado);
      productosFiltrados = productosFiltrados.filter(producto => producto.estado === estado);
    }

    // Filtro por categoría
    if (this.filtroCategoria) {
      const categoriaId = parseInt(this.filtroCategoria);
      productosFiltrados = productosFiltrados.filter(producto => producto.idcategoria === categoriaId);
    }

    this.productosFiltrados = productosFiltrados;
  }

  agregarProducto() {
    this.router.navigate(['/producto-form']);
  }

  editarProducto(id: number) {
    this.router.navigate(['/producto-form', id]);
  }

  verDetalle(id: number) {
    this.router.navigate(['/producto-detail', id]);
  }

  async confirmarEliminacion(producto: Producto) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Está seguro de que desea eliminar el producto "${producto.descripcion}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.eliminarProducto(producto.idproducto);
          }
        }
      ]
    });

    await alert.present();
  }

  async eliminarProducto(id: number) {
    const loading = await this.loadingController.create({
      message: 'Eliminando producto...'
    });
    await loading.present();

    try {
      await this.productoService.deleteProducto(id).toPromise();
      await this.cargarDatos();
      this.presentToast('Producto eliminado correctamente', 'success');
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      this.presentToast('Error al eliminar el producto', 'danger');
    } finally {
      loading.dismiss();
    }
  }

  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    toast.present();
  }
}
