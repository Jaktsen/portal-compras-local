import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UiServiceService } from 'src/app/services/ui-service.service';
import { ButtonBehavior } from 'src/app/components/dialog/dialog.component';

@Component({
  selector: 'app-callback-pago',
  templateUrl: './callback-pago.component.html',
  styleUrls: ['./callback-pago.component.scss']
})
export class CallbackPagoComponent implements OnInit {
  mostrarLoading = true;
  esExito = false;
  esError = false;
  nroOrden = '';
  idTransaccion = '';
  codigo = '';
  mensaje = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private uiService: UiServiceService
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.nroOrden = params.nroOrden || '';
      this.idTransaccion = params.idTransaccion || '';
      this.codigo = params.codigo || '';
      this.mensaje = params.mensaje || '';

      this.mostrarLoading = false;

      if (this.codigo) {
        this.esError = true;
        this.uiService.openPopup({
          content: this.mensaje || 'No se pudo completar el pago. Código: ' + this.codigo,
          title: 'Error en el pago',
          buttonMessage: 'Entendido',
          mainButtonBehavior: ButtonBehavior.SimplyClose,
          isInvertedButton: false,
          imagen: null
        });
      } else {
        this.esExito = true;
      }
    });
  }

  volverInicio() {
    this.router.navigate(['/home']);
  }
}
