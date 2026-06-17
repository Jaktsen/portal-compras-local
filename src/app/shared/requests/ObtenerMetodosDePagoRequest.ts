export class ObtenerMetodosDePagoRequest {
  idProductoDeCompra;
  codTipoLinea;
  admin;
  idContrato;
	coIdPub;
	csId;
	contractIdPub;
  idProductoServicio;
  tipoLinea;
  tipoDocumento;
  numeroDocumento;
  idSesion;
  canal;
  flagPivot;
  constructor(idProductoDeCompra, codTipoLinea, admin,idContrato,IdPub,csId,contractIdPub,idProductoServicio,tipoLinea,tipoDocumento,numeroDocumento,idSesion,canal,flagPivot) {
    this.idProductoDeCompra = idProductoDeCompra;
    this.codTipoLinea = codTipoLinea;
    this.admin = admin;
    this.idContrato = idContrato;
    this.coIdPub = IdPub;
    this.csId = csId;
    this.contractIdPub = contractIdPub;
    this.idProductoServicio = idProductoServicio;
    this.tipoLinea = tipoLinea;
    this.tipoDocumento = tipoDocumento;
    this.numeroDocumento = numeroDocumento;
    this.idSesion = idSesion;
    this.canal = canal;
    this.flagPivot = flagPivot;
  }
}
