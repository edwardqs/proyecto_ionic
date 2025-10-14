import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import { saveOutline, closeOutline } from 'ionicons/icons';

import { ProductoService } from '../../../services/producto.service';
import { CategoriaService } from '../../../services/categoria.service';
import { Producto } from '../../../interfaces/producto.interface';
import { Categoria } from '../../../interfaces/categoria.interface';

@Component({
  selector: 'app-producto-form',
  templateUrl: './producto-form.page.html',
  styleUrls: ['./producto-form.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class ProductoFormPage implements OnInit {
  productoForm: FormGroup;
  categorias: Categoria[] = [];
  loading = false;
  isEditing = false;
  productoId?: number;

  constructor(
    private formBuilder: FormBuilder,
    private productoService: ProductoService,
    private categoriaService: CategoriaService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    addIcons({
      saveOutline,
      closeOutline
    });

    this.productoForm = this.formBuilder.group({
      descripcion: ['', [Validators.required, Validators.maxLength(40)]],
      idcategoria: ['', [Validators.required]],
      precio: ['', [Validators.required, Validators.min(0.01)]],
      cantidad: ['', [Validators.required, Validators.min(0)]],
      estado: [1, [Validators.required]]
    });
  }

  ngOnInit() {
    this.cargarCategorias();
    this.checkEditMode();
  }

  async cargarCategorias() {
    try {
      this.categorias = await this.categoriaService.getCategorias().toPromise() || [];
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      this.presentToast('Error al cargar las categorías', 'danger');
    }
  }

  checkEditMode() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.productoId = parseInt(id);
      this.cargarProducto();
    }
  }

  async cargarProducto() {
    if (!this.productoId) return;

    this.loading = true;
    try {
      const producto = await this.productoService.getProducto(this.productoId).toPromise();
      if (producto) {
        this.productoForm.patchValue({
          descripcion: producto.descripcion,
          idcategoria: producto.idcategoria,
          precio: producto.precio,
          cantidad: producto.cantidad,
          estado: producto.estado
        });
      }
    } catch (error) {
      console.error('Error al cargar producto:', error);
      this.presentToast('Error al cargar el producto', 'danger');
      this.router.navigate(['/producto-list']);
    } finally {
      this.loading = false;
    }
  }

  async guardar() {
    if (this.productoForm.valid) {
      const loading = await this.loadingController.create({
        message: this.isEditing ? 'Actualizando producto...' : 'Guardando producto...'
      });
      await loading.present();

      try {
        const productoData: Omit<Producto, 'idproducto'> = {
          descripcion: this.productoForm.value.descripcion,
          idcategoria: parseInt(this.productoForm.value.idcategoria),
          precio: parseFloat(this.productoForm.value.precio) || 0,
          cantidad: parseInt(this.productoForm.value.cantidad) || 0,
          estado: parseInt(this.productoForm.value.estado)
        };

        if (this.isEditing && this.productoId) {
          await this.productoService.updateProducto(this.productoId, productoData).toPromise();
          this.presentToast('Producto actualizado correctamente', 'success');
        } else {
          await this.productoService.createProducto(productoData).toPromise();
          this.presentToast('Producto creado correctamente', 'success');
        }

        this.router.navigate(['/producto-list']);
      } catch (error) {
        console.error('Error al guardar producto:', error);
        this.presentToast('Error al guardar el producto', 'danger');
      } finally {
        loading.dismiss();
      }
    } else {
      this.markFormGroupTouched();
      this.presentToast('Por favor, complete todos los campos requeridos', 'warning');
    }
  }

  cancelar() {
    this.router.navigate(['/producto-list']);
  }

  private markFormGroupTouched() {
    Object.keys(this.productoForm.controls).forEach(key => {
      const control = this.productoForm.get(key);
      control?.markAsTouched();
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
