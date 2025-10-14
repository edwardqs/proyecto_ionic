import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonButton, IonIcon, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonCardSubtitle, IonItem, IonLabel, IonInput, IonSelect, IonSelectOption,
  IonSpinner, IonText, ToastController, LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { saveOutline, closeOutline } from 'ionicons/icons';

import { CategoriaService } from '../../../services/categoria.service';
import { Categoria } from '../../../interfaces/categoria.interface';

@Component({
  selector: 'app-categoria-form',
  templateUrl: './categoria-form.page.html',
  styleUrls: ['./categoria-form.page.scss'],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, ReactiveFormsModule,
    IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardContent,
    IonCardHeader, IonCardTitle, IonCardSubtitle, IonItem, IonLabel, IonInput,
    IonSelect, IonSelectOption, IonSpinner, IonText
  ]
})
export class CategoriaFormPage implements OnInit {
  categoriaForm: FormGroup;
  isEditing = false;
  categoriaId?: number;
  cargando = false;
  guardando = false;

  constructor(
    private formBuilder: FormBuilder,
    private categoriaService: CategoriaService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    addIcons({ saveOutline, closeOutline });
    
    this.categoriaForm = this.formBuilder.group({
      descripcion: ['', [Validators.required, Validators.maxLength(30)]],
      estado: [1, [Validators.required]]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.categoriaId = parseInt(id);
      this.cargarCategoria();
    }
  }

  async cargarCategoria() {
    if (!this.categoriaId) return;
    
    this.cargando = true;
    try {
      const categoria = await this.categoriaService.getCategoria(this.categoriaId).toPromise();
      if (categoria) {
        this.categoriaForm.patchValue({
          descripcion: categoria.descripcion,
          estado: categoria.estado
        });
      }
    } catch (error) {
      this.presentToast('Error al cargar la categoría: ' + error, 'danger');
      this.router.navigate(['/pages/categorias/categoria-list']);
    } finally {
      this.cargando = false;
    }
  }

  async guardar() {
    if (this.categoriaForm.valid) {
      this.guardando = true;
      const loading = await this.loadingController.create({
        message: this.isEditing ? 'Actualizando categoría...' : 'Creando categoría...'
      });
      await loading.present();

      try {
        const categoriaData = this.categoriaForm.value;
        
        if (this.isEditing && this.categoriaId) {
          await this.categoriaService.updateCategoria(this.categoriaId, categoriaData).toPromise();
          this.presentToast('Categoría actualizada correctamente', 'success');
        } else {
          await this.categoriaService.createCategoria(categoriaData).toPromise();
          this.presentToast('Categoría creada correctamente', 'success');
        }
        
        this.router.navigate(['/categoria-list']);
      } catch (error) {
        this.presentToast('Error al guardar: ' + error, 'danger');
      } finally {
        this.guardando = false;
        await loading.dismiss();
      }
    } else {
      this.marcarCamposComoTocados();
      this.presentToast('Por favor, completa todos los campos requeridos', 'warning');
    }
  }

  cancelar() {
    this.router.navigate(['/categoria-list']);
  }

  private marcarCamposComoTocados() {
    Object.keys(this.categoriaForm.controls).forEach(key => {
      this.categoriaForm.get(key)?.markAsTouched();
    });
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
