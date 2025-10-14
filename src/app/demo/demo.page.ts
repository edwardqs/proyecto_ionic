import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, 
  IonCardTitle, IonCardSubtitle, IonCardContent, IonButton, IonItemDivider, 
  IonSearchbar, IonList, IonItem, IonLabel, IonIcon, IonRefresher, 
  IonRefresherContent, IonInput 
} from '@ionic/angular/standalone';
import { AlertController, ToastController } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';

// Interfaz para definir la estructura de una Fruta
interface Fruta {
  id: number;
  nombre: string;
  precio: number;
  created_at?: string;
  updated_at?: string;
}

@Component({
  selector: 'app-demo',
  templateUrl: './demo.page.html',
  styleUrls: ['./demo.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, 
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, 
    IonButton, IonItemDivider, IonSearchbar, IonList, IonItem, IonLabel, 
    IonIcon, IonRefresher, IonRefresherContent, IonInput
  ]
})
export class DemoPage implements OnInit {
  // URL de la API de Laravel
  private apiUrl = 'http://127.0.0.1:8000/api/';

  private todasLasFrutas: Fruta[] = [];
  public resultados: Fruta[] = [];

  constructor(
    private alertController: AlertController,
    private toastController: ToastController,
    private http: HttpClient,
    private cdr: ChangeDetectorRef // Se inyecta para forzar la actualización de la vista
  ) { }

  ngOnInit() {
    this.cargarFrutas();
  }

  /**
   * Obtiene la lista de frutas desde la API y actualiza la vista.
   */
  cargarFrutas(event?: any) {
    this.http.get<Fruta[]>(`${this.apiUrl}frutas`).subscribe({
      next: (data) => {
        this.todasLasFrutas = data;
        this.resultados = [...this.todasLasFrutas];
        
        // ¡LA SOLUCIÓN! Fuerza a Angular a "repintar" la pantalla con los nuevos datos.
        this.cdr.detectChanges(); 

        if (event) {
          event.target.complete();
        }
      },
      error: (err) => {
        console.error('Error al cargar las frutas:', err);
        this.presentToast('Error al conectar con el servidor de Laravel. ¿Está encendido?', 'danger');
        if (event) {
          event.target.complete();
        }
      }
    });
  }

  /**
   * Guarda una nueva fruta en la base de datos.
   */
  guardarNuevaFruta(nombre: string, precio: number) {
    const fruta = { nombre, precio };
    this.http.post<Fruta>(`${this.apiUrl}frutas`, fruta).subscribe({
      next: () => {
        this.presentToast('Fruta agregada con éxito!', 'success');
        // Vuelve a cargar la lista para que incluya la nueva fruta.
        this.cargarFrutas(); 
      },
      error: (err) => {
        console.error('Error al guardar la fruta:', err);
        this.presentToast('Error al guardar la fruta.', 'danger');
      }
    });
  }
  
  /**
   * Actualiza el precio (o nombre) de una fruta existente.
   */
  actualizarFruta(fruta: Fruta) {
    this.http.put(`${this.apiUrl}frutas/${fruta.id}`, fruta).subscribe({
      next: () => {
        this.presentToast(`Precio de ${fruta.nombre} actualizado`, 'success');
      },
      error: (err) => {
        console.error('Error al actualizar:', err);
        this.presentToast('Error al actualizar el precio.', 'danger');
        // Si hay un error, recargamos para revertir el cambio visual
        this.cargarFrutas();
      }
    });
  }

  /**
   * Filtra la lista de frutas según la entrada del buscador.
   */
  handleInput(event: any) {
    const query = event.target.value.toLowerCase();
    this.resultados = this.todasLasFrutas.filter(fruta =>
      fruta.nombre.toLowerCase().indexOf(query) > -1
    );
  }

  /**
   * Muestra una alerta para que el usuario ingrese una nueva fruta.
   */
  async agregarFruta() {
    const alert = await this.alertController.create({
      header: 'Agregar Fruta',
      inputs: [
        { name: 'nombre', type: 'text', placeholder: 'Nombre de la fruta' },
        { name: 'precio', type: 'number', placeholder: 'Precio', min: 0 }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Agregar',
          handler: (data) => {
            if (data.nombre && data.precio) {
              this.guardarNuevaFruta(data.nombre, data.precio);
            } else {
              this.presentToast('Debes ingresar nombre y precio.', 'warning');
            }
          }
        }
      ]
    });
    await alert.present();
  }
  async confirmarEliminacion(fruta: Fruta) {
  const alert = await this.alertController.create({
    header: 'Confirmar eliminación',
    message: `¿Estás seguro de que quieres eliminar "${fruta.nombre}"?`,
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel',
      },
      {
        text: 'Eliminar',
        handler: () => {
          this.eliminarFruta(fruta);
        },
      },
    ],
  });

  await alert.present();
}
eliminarFruta(fruta: Fruta) {
  this.http.delete(`${this.apiUrl}frutas/${fruta.id}`).subscribe({
    next: () => {
      this.presentToast(`"${fruta.nombre}" ha sido eliminada.`, 'success');
      // Refrescamos la lista para que el cambio se vea al instante
      this.cargarFrutas();
    },
    error: (err) => {
      console.error('Error al eliminar la fruta:', err);
      this.presentToast('Error al eliminar la fruta.', 'danger');
    }
  });
}

  /**
   * Muestra un mensaje temporal (toast) en la parte inferior de la pantalla.
   */
  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2500,
      position: 'bottom',
      color: color
    });
    await toast.present();
  }
}