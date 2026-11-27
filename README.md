# Certamen 3 - Marco Canquil - Backend

BFF SansanSalud desarrollado con NestJS, TypeScript y Axios, siguiendo la
estructura del ejercicio [KFCMac del profesor Araya](https://github.com/saferayar/kfcmacbff).
Consulta la API hospitalaria simulada en Mockoon y entrega datos reducidos al cliente.

## Ejecutar Mockoon

El archivo `sansansalud.mockoon.json`, ubicado en la raíz de este repositorio,
contiene el entorno completo y los tres registros de ejemplo del Swagger.

1. Abrir Mockoon y elegir **File > Open environment**.
2. Seleccionar `sansansalud.mockoon.json`.
3. Iniciar el entorno **SansanSalud - API hospitalaria**, configurado en el puerto **3001**.

También se puede iniciar desde una terminal con Node.js y npm:

```sh
npx --yes @mockoon/cli@9.10.0 start --data ./sansansalud.mockoon.json
```

La API simulada dispone de estas rutas:

| Método | Ruta | Respuesta |
| --- | --- | --- |
| GET | `/api/atenciones` | Lista completa de tres atenciones |
| GET | `/api/atenciones/:id` | Atención completa o error 404 |

Los IDs disponibles son `AT-101`, `AT-102` y `AT-103`.
El detalle utiliza reglas por ID; cualquier otro ID responde 404.

## Ejecutar el BFF

Requiere Node.js 24 LTS y npm. Con Mockoon en ejecución, abrir otra terminal
en la raíz del repositorio:

```sh
npm ci
npm run start:dev
```

El BFF escucha en **http://localhost:3000** por defecto y tiene CORS habilitado.
La variable `PORT` permite cambiar su puerto. La API externa se consulta en
`http://localhost:3001`; ese puerto corresponde a Mockoon.
Para detener los procesos, presionar Ctrl+C en sus terminales.

| Método | Ruta del BFF | Respuesta |
| --- | --- | --- |
| GET | `/atenciones` | Lista de atenciones reducidas |
| GET | `/atenciones/:id` | Atención reducida o error 404 |
| GET | `/hello` | Comprobación de arranque: `Hello World!` |

## Transformaciones

El Controller consulta el Service, que obtiene `response.data` mediante Axios.
Luego aplica `AtencionMapper` para construir el DTO que recibe el cliente:

- Paciente y médico: inicial del nombre, punto y apellido.
- Especialidad: minúsculas.
- Copago: 20% para FONASA, 30% para ISAPRE y 100% para PARTICULAR.
- Conserva ID, fecha, previsión y estado.

La respuesta omite RUT, nombres completos, valor total de la consulta, box,
observaciones internas, sucursal y código arancelario.

Por ejemplo, `GET http://localhost:3000/atenciones/AT-101` devuelve:

```json
{
  "id": "AT-101",
  "paciente": "C. Valenzuela",
  "medico": "R. Munoz",
  "especialidad": "cardiologia",
  "fechaHora": "2026-12-01T09:30:00Z",
  "prevision": "FONASA",
  "copago": 9000,
  "estado": "CONFIRMADA"
}
```

## Comprobar respuestas y errores

Con ambos procesos iniciados, ejecutar en PowerShell:

```powershell
Invoke-RestMethod http://localhost:3000/atenciones
Invoke-RestMethod http://localhost:3000/atenciones/AT-102
Invoke-RestMethod http://localhost:3000/atenciones/AT-103
curl.exe -i http://localhost:3000/atenciones/NO-EXISTE
```

Los copagos esperados son 9000, 18000 y 50000, respectivamente.
Un ID desconocido devuelve HTTP 404 con el mensaje `Atención médica no encontrada`.

Para simular HTTP 500 desde la API externa, seleccionar en Mockoon la ruta
`GET /api/atenciones`, marcar la respuesta **Error interno (500)** como predeterminada
y consultar `GET http://localhost:3000/atenciones`.
El BFF debe responder HTTP 500 con un mensaje controlado.
Después, volver a marcar **Listado (200)** como predeterminada.

Para comprobar una falla de conexión, detener Mockoon y consultar cualquiera de
las dos rutas del BFF: ambas deben responder HTTP 500 sin exponer el error de Axios.
Iniciar nuevamente Mockoon al terminar.

## Estructura

```text
sansansalud.mockoon.json
src/
  dto/
    atencion-api.ts
    atencion.ts
  atenciones/
    atenciones.controller.ts
    atenciones.service.ts
  utils/
    atencion-mapper.ts
  app.controller.ts
  app.service.ts
  app.module.ts
  main.ts
test/
  atenciones.e2e-spec.ts
```

Los archivos `.spec.ts` comprueban las transformaciones y el manejo de errores.
Las pruebas automatizadas simulan Axios y no requieren Mockoon.

## Verificación

```sh
npm run build
npm run lint
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

## Entrega

Entregar la URL del repositorio GitHub con el código y
`sansansalud.mockoon.json` en su raíz. El archivo JSON incluye los datos y
las respuestas necesarias para abrir el entorno en Mockoon sin archivos externos.
Realizar el último commit dentro del plazo indicado por el docente.
