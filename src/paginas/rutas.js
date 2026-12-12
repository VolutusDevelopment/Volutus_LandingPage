import Inicio from './Inicio.jsx'
import Ley21719 from './Ley21719.jsx'
import Nosotros from './Nosotros.jsx'
import OperacionVenganza from './OperacionVenganza.jsx'
import { CARGAS } from '../lib/operacion-venganza/cargas.js'
import Privacidad from './Privacidad.jsx'
import Servicio from './Servicio.jsx'
import IndiceDeServicios from './IndiceDeServicios.jsx'
import Articulos from './Articulos.jsx'
import Brief from './Brief.jsx'
import Opiniones from './Opiniones.jsx'
import QueEsUnAgenteDeIa from './articulos/guias/QueEsUnAgenteDeIa.jsx'
import PaginaWebOTiendaOnline from './articulos/guias/PaginaWebOTiendaOnline.jsx'
import SoftwareAMedidaOYaHecho from './articulos/guias/SoftwareAMedidaOYaHecho.jsx'
import PlanillaOSistemaDeGestion from './articulos/guias/PlanillaOSistemaDeGestion.jsx'
import QueAutomatizarPrimero from './articulos/guias/QueAutomatizarPrimero.jsx'
import QuePrepararAntesDeCotizar from './articulos/guias/QuePrepararAntesDeCotizar.jsx'
import DosFormasDeTrabajar from './articulos/guias/DosFormasDeTrabajar.jsx'
import DatosDeTusClientesYLaLey from './articulos/guias/DatosDeTusClientesYLaLey.jsx'
import PorQueNoTeSirvioLaHerramienta from './articulos/guias/PorQueNoTeSirvioLaHerramienta.jsx'
import ConectarConLoQueYaUsas from './articulos/guias/ConectarConLoQueYaUsas.jsx'
import BoletaFacturaYSii from './articulos/guias/BoletaFacturaYSii.jsx'
import ComoSePagaEnLinea from './articulos/guias/ComoSePagaEnLinea.jsx'
import CasosParaUnAgenteDeIa from './articulos/guias/CasosParaUnAgenteDeIa.jsx'
import ComoTrabajamos from './articulos/guias/ComoTrabajamos.jsx'
import PaginaWebResponsive from './articulos/guias/PaginaWebResponsive.jsx'
import IaEnLaFormula1 from './opiniones/IaEnLaFormula1.jsx'
import { CazaDePatos, ErrorDelServidor, NoEncontrada } from './PaginaDeError.jsx'
import { SERVICIOS } from '../lib/servicios.js'
import { PAGINAS_DEL_INDICE, rutaDePagina } from '../lib/meta.js'

// Cada ruta declarada en PAGINAS (lib/meta.js) necesita su componente. El mapa
// se indexa por ruta y no por archivo para que la fuente de verdad siga siendo
// meta.js: si alguien añade una ruta allí y olvida el componente, el prerender
// falla al construir y no en producción. Lo usan el prerender y el modo dev,
// que le pasan a cada componente su `ruta`.
//
// Las páginas de servicio comparten su marco (Servicio.jsx): la ruta dice cuál
// pinta. Lo mismo las páginas del índice de artículos (Articulos.jsx).
export const COMPONENTES = {
  '/': Inicio,
  '/servicios': IndiceDeServicios,
  ...Object.fromEntries(SERVICIOS.filter(({ ruta }) => ruta).map(({ ruta }) => [ruta, Servicio])),
  ...Object.fromEntries(Array.from({ length: PAGINAS_DEL_INDICE }, (_, i) => [rutaDePagina(i + 1), Articulos])),
  '/opiniones': Opiniones,
  '/opiniones/ia-en-la-formula-1': IaEnLaFormula1,
  '/articulos/que-es-un-agente-de-ia': QueEsUnAgenteDeIa,
  '/articulos/pagina-web-o-tienda-online': PaginaWebOTiendaOnline,
  '/articulos/software-a-medida-o-ya-hecho': SoftwareAMedidaOYaHecho,
  '/articulos/planilla-o-sistema-de-gestion': PlanillaOSistemaDeGestion,
  '/articulos/que-automatizar-primero': QueAutomatizarPrimero,
  '/articulos/que-preparar-antes-de-cotizar': QuePrepararAntesDeCotizar,
  '/articulos/dos-formas-de-trabajar': DosFormasDeTrabajar,
  '/articulos/datos-de-tus-clientes-y-la-ley': DatosDeTusClientesYLaLey,
  '/articulos/por-que-no-te-sirvio-la-herramienta': PorQueNoTeSirvioLaHerramienta,
  '/articulos/conectar-con-lo-que-ya-usas': ConectarConLoQueYaUsas,
  '/articulos/boleta-factura-y-sii': BoletaFacturaYSii,
  '/articulos/como-se-paga-en-linea': ComoSePagaEnLinea,
  '/articulos/casos-para-un-agente-de-ia': CasosParaUnAgenteDeIa,
  '/articulos/como-trabajamos': ComoTrabajamos,
  '/articulos/pagina-web-responsive': PaginaWebResponsive,
  '/nosotros': Nosotros,
  '/operacion-venganza': OperacionVenganza,
  '/operacion-venganza/patoon-4': OperacionVenganza,
  '/operacion-venganza/despegue': OperacionVenganza,
  '/operacion-venganza/nivel-1': OperacionVenganza,
  '/operacion-venganza/regreso': OperacionVenganza,
  '/operacion-venganza/entrada': OperacionVenganza,
  '/operacion-venganza/nivel-2': OperacionVenganza,
  '/operacion-venganza/retirada': OperacionVenganza,
  '/operacion-venganza/la-ultima-opcion': OperacionVenganza,
  '/operacion-venganza/preparativos': OperacionVenganza,
  '/operacion-venganza/nivel-3': OperacionVenganza,
  '/operacion-venganza/la-sala-de-mando': OperacionVenganza,
  '/operacion-venganza/ultimo-ataque': OperacionVenganza,
  '/operacion-venganza/el-regreso-del-fantasma': OperacionVenganza,
  '/operacion-venganza/desolacion': OperacionVenganza,
  '/operacion-venganza/indice': OperacionVenganza,
  ...Object.fromEntries(Object.keys(CARGAS).map((ruta) => [ruta, OperacionVenganza])),
  '/privacidad': Privacidad,
  '/ley21719': Ley21719,
  '/brief-web': Brief,
  '/404': NoEncontrada,
  '/500': ErrorDelServidor,
  '/patos': CazaDePatos,
}
