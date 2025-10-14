import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonButton, IonIcon, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonCardSubtitle, IonSpinner, IonBadge, IonText,
  AlertController, ToastController, LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline, cubeOutline } from 'ionicons/icons';

import { CategoriaService } from '../../../services/categoria.service';
import { Categoria } from '../../../interfaces/categoria.interface';

@Component({
  selector: 'app-categoria-detail',
  templateUrl: './categoria-detail.page.html',
  styleUrls: ['./categoria-detail.page.scss'],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,
    IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardContent,
    IonCardHeader, IonCardTitle, IonCardSubtitle, IonSpinner, IonBadge, IonText
  ]
})
export class CategoriaDetailPage implements OnInit {
  categoria?: Categoria;
  loading = false;
  categoriaId?: number;

  constructor(
    private categoriaService: CategoriaService,
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    addIcons({ createOutline, trashOutline, cubeOutline });
  }

  ngOnInit() {
    this.categoriaId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.categoriaId) {
      this.cargarCategoria();
    }
  }

  async cargarCategoria() {
    this.loading = true;
    try {
      this.categoria = await this.categoriaService.getCategoria(this.categoriaId!).toPromise();
    } catch (error) {
      console.error('Error al cargar categoría:', error);
      this.presentToast('Error al cargar la categoría', 'danger');
    } finally {
      this.loading = false;
    }
  }

  editarCategoria() {
    this.router.navigate(['/categoria-form', this.categoriaId]);
  }

  async confirmarEliminacion() {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Está seguro de que desea eliminar la categoría "${this.categoria?.descripcion}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.eliminarCategoria();
          }
        }
      ]
    });
    await alert.present();
  }

  async eliminarCategoria() {
    const loading = await this.loadingController.create({
      message: 'Eliminando categoría...'
    });
    await loading.present();

    try {
      await this.categoriaService.deleteCategoria(this.categoriaId!).toPromise();
      this.presentToast('Categoría eliminada correctamente', 'success');
      this.router.navigate(['/categoria-list']);
    } catch (error) {
      console.error('Error al eliminar categoría:', error);
      this.presentToast('Error al eliminar la categoría', 'danger');
    } finally {
      loading.dismiss();
    }
  }

  verProductos() {
    this.router.navigate(['/producto-list'], { 
      queryParams: { categoria: this.categoriaId } 
    });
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
