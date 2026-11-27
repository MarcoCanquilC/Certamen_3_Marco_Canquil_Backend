# Instrucciones de trabajo del backend

## Antes de modificar

- Leer el enunciado y revisar los archivos existentes y `package.json`.
- Reutilizar la base y modificar la menor cantidad de archivos posible.
- Implementar solo lo solicitado, sin refactorizaciones ajenas al cambio.
- No inventar atributos, endpoints, URLs, puertos ni respuestas de la API.
- Adaptar Algo y sus nombres a la entidad solicitada cuando corresponda.

## Estructura

```text
src/
  dto/
    algo.ts
    algo-api.ts
  algo/
    algo.controller.ts
    algo.service.ts
  utils/
    algo-mapper.ts
  app.controller.ts
  app.service.ts
  app.module.ts
  main.ts
```

Mantener esta organizacion. Los archivos `.spec.ts` contienen las pruebas.
No crear otra carpeta bff dentro de este repositorio.

## Flujo del ejemplo KFCMac

```text
Frontend -> Controller -> Service -> API externa
API externa -> Service -> Controller -> Mapper -> respuesta al frontend
```

En el ejercicio, el Service obtiene pedidos con Axios; el Controller
recibe el arreglo y usa `map` con el Mapper para preparar la respuesta.
El Mapper cambia nombres de propiedades y transforma valores cuando hace falta.
Aplicar ese mismo flujo a la entidad del enunciado, con logica directa.

- **Controller:** definir rutas con `@Controller` y los decoradores HTTP
  correspondientes. Inyectar el Service por constructor, esperar su resultado,
  aplicar el Mapper cuando corresponda y retornar los datos. Usar `@Body`,
  `@Param` o `@Query` solo cuando la operacion los necesite.
- **Service:** usar `@Injectable`, Axios, `async/await` y tipos explicitos.
  Obtener los datos desde `response.data`. En consultas de listado, seguir
  el ejemplo de clases con `try/catch` y retornar `[]` si falla la consulta,
  salvo que el enunciado pida otro comportamiento. No extender esa regla
  automaticamente a creaciones, modificaciones o eliminaciones.
- **DTO:** usar clases simples. `AlgoApi` representa los datos externos y
  `Algo` los datos requeridos por el frontend. Agregar solo los atributos
  necesarios y sus tipos; no incorporar logica ni solicitudes HTTP.
- **Mapper:** crear el DTO de destino, asignar sus propiedades y retornarlo.
  Usar `?.` o transformaciones sencillas cuando sean necesarias. Mantenerlo
  como clase simple, como en KFCMac; no agregar HTTP ni logica de negocio.
- **AppModule:** registrar Controllers y Services en `controllers` y `providers`.
- **main.ts:** conservar el arranque de NestJS, CORS y `PORT` con 3000 por defecto.

El frontend esta en otro repositorio. La API externa y su direccion aun
no estan definidas; Axios ya esta instalado para cuando se necesite.

## Referencia local del ejercicio KFCMac

Esta explicacion permite trabajar sin acceder a GitHub. Describe el codigo
consultado del profesor, commit `18d618cf346f299e216d0c9fb7365612226c65d4`.
Los fragmentos siguientes son ejemplos de documentacion: no agregarlos a
`src` automaticamente. Los archivos Algo actuales deben seguir vacios hasta
que una tarea requiera implementarlos.

### Recorrido de una consulta

1. El frontend solicita `GET /pedidos` al BFF, que escucha en el puerto 3000.
2. NestJS encuentra `PedidosController` por `@Controller('pedidos')` y ejecuta
   el metodo marcado con `@Get('/')`.
3. El Controller llama `await this.pedidosService.getPedidos()`.
4. El Service usa `axios.get<PedidoApi[]>` para consultar
   `http://localhost:3001/api/pedidos` y devuelve `response.data`.
5. El Controller crea `new PedidosMapper()` y transforma cada elemento con
   `pedidosApi.map((pedidoApi) => mapper.toPedido(pedidoApi))`.
6. El Controller retorna el arreglo de DTO `Pedido`; NestJS lo envia como JSON.

El puerto 3001 y `/api/pedidos` pertenecen al ejemplo del profesor.
No configuran la API de este certamen ni deben copiarse como destino real.

### Datos y transformacion del ejemplo

`PedidoApi` contiene los atributos externos: `id`, `nombreCliente`,
`tipoPedido`, `total`, `medioPago`, `icono`, `imagenUrl` y `fecha`.
`Pedido` expone solamente `nombre`, `total`, `tipo` y `medioPago`.

El Mapper realiza estas asignaciones:

```ts
const pedido = new Pedido();

pedido.nombre = pedidoApi?.nombreCliente;
pedido.tipo = pedidoApi?.tipoPedido?.toLowerCase();
pedido.total = pedidoApi?.total;
pedido.medioPago = pedidoApi?.medioPago;

return pedido;
```

Por ejemplo, un objeto externo con `nombreCliente: 'Ana'`,
`tipoPedido: 'RETIRO'`, `total: 12000` y `medioPago: 'Tarjeta'`
se convierte en `{ nombre: 'Ana', tipo: 'retiro', total: 12000,
medioPago: 'Tarjeta' }`. Los demas atributos externos no se entregan.
No copiar estos campos al DTO Algo: definir los del enunciado.

### Aplicacion del patron a los archivos Algo

Este ejemplo ilustra el Controller cuando se solicite un listado.
Supone que ya se implementaron `getAlgos()` y `toAlgo()` y que existen
los DTO correspondientes. El nombre de la ruta se adapta al enunciado.

```ts
import { Controller, Get } from '@nestjs/common';
import { Algo } from '../dto/algo';
import { AlgoService } from './algo.service';
import { AlgoMapper } from '../utils/algo-mapper';

@Controller('algo')
export class AlgoController {
  constructor(private readonly algoService: AlgoService) {}

  @Get('/')
  async getAlgos(): Promise<Algo[]> {
    const algosApi = await this.algoService.getAlgos();
    const mapper = new AlgoMapper();

    const algos = algosApi.map((algoApi) => mapper.toAlgo(algoApi));

    return algos;
  }
}
```

Para completar el Service, seguir este orden dentro de su metodo:

```ts
try {
  const response = await axios.get<AlgoApi[]>('URL_API_DEL_ENUNCIADO');

  return response.data;
} catch {
  return [];
}
```

`URL_API_DEL_ENUNCIADO` es un marcador explicativo, no una URL funcional.
El Service requiere los imports de Axios y AlgoApi, `@Injectable()` y
un metodo `async getAlgos(): Promise<AlgoApi[]>`. Usar Axios directamente,
como el profesor; no introducir HttpModule, repositorios u otras capas.

El Mapper requiere los imports de Algo y AlgoApi y un metodo
`toAlgo(algoApi: AlgoApi): Algo`. Dentro, crear `new Algo()`, asignar
solo los campos necesarios desde `algoApi` y retornar esa instancia.
No usar un Mapper vacio para devolver objetos sin datos como solucion final.

`AlgoService` se inyecta mediante el constructor del Controller porque
esta registrado en `providers` de AppModule. `AlgoController` debe estar
registrado en `controllers`. El Mapper se instancia directamente y no
necesita registrarse en el modulo, siguiendo el ejercicio KFCMac.

### Limites del ejemplo

- Si Axios falla al consultar el listado, el Service devuelve `[]` y el
  Controller devuelve ese arreglo. Eso no confirma que la API este disponible.
- El ejemplo solo sirve de patron para las operaciones que se soliciten.
  No agregar un POST vacio ni endpoints sin implementar.
- Para otra operacion, utilizar su metodo HTTP y recibir sus datos con los
  decoradores necesarios; no deducir reglas de escritura desde el listado.
- `/hello` comprueba el arranque del BFF, no la conexion con una API externa.
- Mantener AppModule y main.ts existentes; no reconstruir el proyecto para
  agregar una entidad ni instalar nuevamente dependencias ya declaradas.

## Simplicidad y formato

- Escribir codigo sencillo, directo y facil de leer, al nivel del ejercicio.
- Conservar la indentacion del archivo; para archivos nuevos usar 2 espacios,
  como la configuracion base de NestJS. No mezclar tabulaciones y espacios.
- Separar imports, clases, metodos y bloques logicos con lineas en blanco.
- Usar espacios alrededor de operadores y despues de comas; no comprimir codigo.
- Usar PascalCase para clases, camelCase para variables y metodos, y nombres
  de archivo como `algo.controller.ts`, `algo.service.ts` y `algo-mapper.ts`.
- Mantener tipos de TypeScript, imports necesarios y comentarios breves utiles.
- Evitar dependencias nuevas, capas, interfaces o utilidades sin necesidad.
- No agregar bases de datos, ORM, autenticacion, validaciones, telemetria,
  configuraciones ni optimizaciones salvo que lo solicitado lo requiera.
- No crear operaciones CRUD completas si solo se pide una parte.
- No reformatear todo el repositorio por un cambio pequeno.

## Verificacion

Para instalar y trabajar: `npm ci` y `npm run start:dev`.

Despues de cambios de codigo, ejecutar `npm run build` y `npm run lint`.
Ejecutar las pruebas afectadas; conservar y ajustar las existentes cuando
cambien nombres, dependencias o rutas. No agregar pruebas de relleno.

```sh
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

Para cambios solo de documentacion, comprobar rutas, referencias y contenido.
Al terminar, resumir los cambios, lo comprobado y lo que quede pendiente.

## Alcance y referencia

Este repositorio contiene solamente el BFF: NestJS, TypeScript y Axios.
Seguir la estructura y la forma de trabajo del ejercicio KFCMac del profesor Araya:
https://github.com/saferayar/kfcmacbff

La base conserva archivos genericos Algo. No implementar funcionalidades
ni completar los esqueletos hasta que el enunciado lo requiera.
El endpoint `GET /hello` sirve para comprobar el arranque.
