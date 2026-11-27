# Certamen 3 - Marco Canquil - Backend

Base generica de backend BFF con NestJS, TypeScript y Axios.
Sigue la estructura del ejercicio KFCMac del profesor Araya:
https://github.com/saferayar/kfcmacbff

Las instrucciones de trabajo del backend estan en `AGENTS.md`.

## Instalar y ejecutar

Requiere Node.js 24 LTS y npm.

```sh
npm ci
npm run start:dev
```

El backend usa el puerto 3000 por defecto y tiene CORS habilitado.
Abre http://localhost:3000/hello para comprobar `Hello World!`.
Para detenerlo, presiona Ctrl+C.
El frontend vive en otro repositorio y usa http://localhost:3001.

## Estructura de la base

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

Se conservan tambien los archivos `.spec.ts` de la base del profesor.

- `Algo` define los datos que necesita el frontend.
- `AlgoApi` define los datos que entrega la API externa.
- `AlgoController` recibira las solicitudes del frontend.
- `AlgoService` consultara la API externa mediante Axios.
- `AlgoMapper` adaptara los datos externos al DTO del frontend.
- `AppModule` registra el Controller y el Service.

Las clases Algo son esqueletos sin campos, endpoints ni conexiones a APIs.
Los nombres y la implementacion se adaptaran al enunciado del certamen.
El unico endpoint de prueba implementado es `GET /hello`.

## Comprobar la base

```sh
npm run build
npm run lint
npm test -- --runInBand
npm run test:e2e -- --runInBand
```
