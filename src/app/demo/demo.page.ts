import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonGrid, IonRow, IonCol, IonButton, IonItemDivider, IonSearchbar, IonList, IonItem, IonLabel, IonIcon } from '@ionic/angular/standalone';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-demo',
  templateUrl: './demo.page.html',
  styleUrls: ['./demo.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonGrid, IonRow, IonCol, IonButton, IonItemDivider, IonSearchbar, IonList, IonItem, IonLabel, IonIcon]
})
export class DemoPage implements OnInit {
    private todasLasFrutas = ['Manzana', 'Banana', 'Fresa', 'Piña', 'Naranja', 'Mango', 'Uva', 'Limón', 'Durazno', 'Mandarina', 'Melocotón'];
    public resultados = [...this.todasLasFrutas];

    // Inyectamos los controladores en el constructor para poder usarlos
  constructor(
    private alertController: AlertController,
    private toastController: ToastController
  ) { }
  /**
   * 1. Lógica para la Alerta (Alert)
   * Las alertas son ventanas emergentes que requieren una acción del usuario.
   */
  async presentAlert() {
    const alert = await this.alertController.create({
      header: 'Alerta',
      message: 'Este es un mensaje de alerta',
      buttons: ['Aceptar', 'Cancelar']
    });
    await alert.present();
  }

  /*
   * 2. Lógica para el Toast
   * Los toasts son notificaciones pequeñas y temporales que no interrumpen al usuario.
   */
async presentToast() {
    const toast = await this.toastController.create({ 
      message: '¡Operación realizada con éxito!',
      duration: 2000, // Duración en milisegundos
      position: 'bottom', // Puede ser 'top', 'bottom' o 'middle'
      color: 'success'
    });
    await toast.present();
  }
  /**
   * 3. Lógica para la Barra de Búsqueda (Searchbar)
   * Esta función se ejecuta cada vez que el usuario escribe en la barra.
   */
  handleInput(event: any) {
    // Obtenemos el valor escrito por el usuario
    const query = event.target.value.toLowerCase();
    
    // Filtramos la lista original de frutas
    this.resultados = this.todasLasFrutas.filter(fruta => 
      fruta.toLowerCase().indexOf(query) > -1
    );
  }
  /**
   * 4. Lógica para Agregar una nueva Fruta
   * Usa una alerta con un campo de input para pedir datos al usuario.
   */

  async agregarFruta() {
    const alert = await this.alertController.create({
      header: 'Agregar Fruta',
      inputs: [
        {
          name: 'nuevaFruta',
          type: 'text',
          placeholder: 'Nombre de la fruta'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Agregar',
          handler: (data) => {
            if (data.nuevaFruta) {
              this.todasLasFrutas.push(data.nuevaFruta);
              this.resultados = [...this.todasLasFrutas];
            }
          }
        }
      ]
    });
    await alert.present();
  }

  ngOnInit() {
  }
}
