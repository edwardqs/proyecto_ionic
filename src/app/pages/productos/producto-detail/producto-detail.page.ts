import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController, LoadingController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  createOutline, 
  trashOutline, 
  eyeOutline, 
  arrowBackOutline, 
  alertCircleOutline,
  pricetagOutline,
  cashOutline,
  cubeOutline
} from 'ionicons/icons';

import { ProductoService } from '../../../services/producto.service';
import { Producto } from '../../../interfaces/producto.interface';

@Component({
  selector: 'app-producto-detail',
  templateUrl: './producto-detail.page.html',
  styleUrls: ['./producto-detail.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ProductoDetailPage implements OnInit {
  producto?: Producto;
  loading = false;
  productoId?: number;

  constructor(
    private productoService: ProductoService,
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    addIcons({
      createOutline,
      trashOutline,
      eyeOutline,
      arrowBackOutline,
      alertCircleOutline,
      pricetagOutline,
      cashOutline,
      cubeOutline
    });
  }

  ngOnInit() {
    this.getProductoId();
    if (this.productoId) {
      this.cargarProducto();
    }
  }

  getProductoId() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productoId = parseInt(id);
    }
  }

  async cargarProducto() {
    if (!this.productoId) return;

    this.loading = true;
    try {
      this.producto = await this.productoService.getProducto(this.productoId).toPromise();
    } catch (error) {
      console.error('Error al cargar producto:', error);
      this.presentToast('Error al cargar el producto', 'danger');
    } finally {
      this.loading = false;
    }
  }

  editarProducto() {
    if (this.productoId) {
      this.router.navigate(['/producto-form', this.productoId]);
    }
  }

  async confirmarEliminacion() {
    if (!this.producto) return;

    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Está seguro de que desea eliminar el producto "${this.producto.descripcion}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.eliminarProducto();
          }
        }
      ]
    });

    await alert.present();
  }

  async eliminarProducto() {
    if (!this.productoId) return;

    const loading = await this.loadingController.create({
      message: 'Eliminando producto...'
    });
    await loading.present();

    try {
      await this.productoService.deleteProducto(this.productoId).toPromise();
      this.presentToast('Producto eliminado correctamente', 'success');
      this.router.navigate(['/producto-list']);
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      this.presentToast('Error al eliminar el producto', 'danger');
    } finally {
      loading.dismiss();
    }
  }

  verCategoria() {
    if (this.producto?.idcategoria) {
      this.router.navigate(['/categoria-detail', this.producto.idcategoria]);
    }
  }

  volverALista() {
    this.router.navigate(['/producto-list']);
  }

  getStockClass(): string {
    if (!this.producto) return '';
    
    if (this.producto.cantidad === 0) {
      return 'stock-empty';
    } else if (this.producto.cantidad <= 5) {
      return 'stock-low';
    } else {
      return 'stock-normal';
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
