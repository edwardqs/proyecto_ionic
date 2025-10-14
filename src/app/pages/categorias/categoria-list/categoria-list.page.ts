import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton,
  IonButton, IonIcon, IonRefresher, IonRefresherContent, IonCard, 
  IonCardContent, IonCardHeader, IonCardTitle, IonCardSubtitle,
  IonSearchbar, IonSegment, IonSegmentButton, IonLabel, IonSpinner,
  IonList, IonBadge, IonFab, IonFabButton,
  AlertController, ToastController, LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  refreshOutline, eyeOutline, createOutline, trashOutline, 
  folderOpenOutline, add 
} from 'ionicons/icons';

import { CategoriaService } from '../../../services/categoria.service';
import { Categoria } from '../../../interfaces/categoria.interface';

@Component({
  selector: 'app-categoria-list',
  templateUrl: './categoria-list.page.html',
  styleUrls: ['./categoria-list.page.scss'],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,
    IonButtons, IonMenuButton, IonButton, IonIcon, IonRefresher, 
    IonRefresherContent, IonCard, IonCardContent, IonCardHeader, 
    IonCardTitle, IonCardSubtitle, IonSearchbar, IonSegment, 
    IonSegmentButton, IonLabel, IonSpinner, IonList, IonBadge, 
    IonFab, IonFabButton
  ]
})
export class CategoriaListPage implements OnInit {
  categorias: Categoria[] = [];
  categoriasFiltradas: Categoria[] = [];
  loading = false;
  terminoBusqueda = '';
  filtroEstado = 'todos';

  constructor(
    private categoriaService: CategoriaService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    addIcons({ 
      refreshOutline, eyeOutline, createOutline, trashOutline, 
      folderOpenOutline, add 
    });
  }

  ngOnInit() {
    this.cargarCategorias();
  }

  async cargarCategorias() {
    this.loading = true;
    try {
      this.categorias = await this.categoriaService.getCategorias().toPromise() || [];
      this.aplicarFiltros();
      this.presentToast('Categorías cargadas correctamente', 'success');
    } catch (error) {
      this.presentToast('Error al cargar categorías: ' + error, 'danger');
    } finally {
      this.loading = false;
    }
  }

  async refreshCategorias(event?: any) {
    await this.cargarCategorias();
    if (event) {
      event.target.complete();
    }
  }

  handleSearch(event: any) {
    this.terminoBusqueda = event.target.value.toLowerCase();
    this.aplicarFiltros();
  }

  filtrarPorEstado() {
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    let resultado = [...this.categorias];

    // Filtro por término de búsqueda
    if (this.terminoBusqueda) {
      resultado = resultado.filter(categoria => 
        categoria.descripcion.toLowerCase().includes(this.terminoBusqueda)
      );
    }

    // Filtro por estado
    if (this.filtroEstado !== 'todos') {
      resultado = resultado.filter(categoria => 
        categoria.estado === parseInt(this.filtroEstado)
      );
    }

    this.categoriasFiltradas = resultado;
  }

  agregarCategoria() {
    this.router.navigate(['/categoria-form']);
  }

  editarCategoria(id: number) {
    this.router.navigate(['/categoria-form', id]);
  }

  verDetalle(id: number) {
    this.router.navigate(['/categoria-detail', id]);
  }

  async confirmarEliminacion(categoria: Categoria) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de que deseas eliminar la categoría "${categoria.descripcion}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.eliminarCategoria(categoria.idcategoria);
          }
        }
      ]
    });

    await alert.present();
  }

  async eliminarCategoria(id: number) {
    const loading = await this.loadingController.create({
      message: 'Eliminando categoría...'
    });
    await loading.present();

    try {
      await this.categoriaService.deleteCategoria(id).toPromise();
      await this.cargarCategorias();
      this.presentToast('Categoría eliminada correctamente', 'success');
    } catch (error) {
      this.presentToast('Error al eliminar categoría: ' + error, 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
