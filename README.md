# Sistema IoT de geolocalización y geocercado para ganado (LoRa)

Trabajo de grado de Danny Escalante. Un collar con GPS envía la posición del animal por LoRa a una estación base, que la reenvía por WiFi a un backend con PostGIS. El backend detecta las salidas de la geocerca, avisa por Telegram y un dashboard web muestra el rebaño en un mapa.

## Demostración en línea

**https://tg-escalante-iot-ganado-lora-codigo.onrender.com/**

Acceso para la demostración:

| Usuario | Contraseña |
|---|---|
| `jurado` | `aNHH6eyyLAHE` |

- Estas credenciales son solo de la demostración (copia de datos); el sistema de la finca usa otras.
- La primera carga puede tardar alrededor de 1 minuto: el servidor gratuito se duerme cuando no tiene visitas.
- La demostración usa una **copia** de la base de datos con lecturas reales de las pruebas en la finca (potrero piloto de 1,29 ha, octubre y noviembre de 2026). No recibe datos en vivo del collar.
- Las dos vacas del mapa repiten lecturas reales del collar del 22/10/2026:
  - **Lucero** (verde, dentro): lecturas tomadas mientras el animal pastaba dentro del potrero.
  - **Canela** (roja, fuera): la salida real del potrero de las 17:10, detectada por el sistema.
- Las alertas de Telegram están desactivadas en la demostración.

## Versión de la tesis

La versión entregada es la etiqueta [`tesis-v1.0`](https://github.com/dannyyescalante/TG_Escalante_IoT_Ganado_LoRa_Codigo/tree/tesis-v1.0) (commit `a4a110f`).

## Componentes

| Carpeta | Contenido | Tecnologías |
|---|---|---|
| `firmware/collar` | Collar: GPS, buffer en memoria RTC, deep sleep, envío LoRa con ACK | ESP32 (LilyGO T-Beam), PlatformIO, RadioLib, TinyGPSPlus |
| `firmware/estacion-base` | Estación base: recepción LoRa, ACK, cola y reenvío HTTP | ESP32 (LilyGO T-Beam), PlatformIO, RadioLib |
| `firmware/shared` | Protocolo y parámetros de radio comunes (915 MHz, SF9, BW 125 kHz) | C++ |
| `backend` | API REST, geocercas, eventos de entrada y salida, alertas | Node.js, Express, TypeScript, PostgreSQL + PostGIS |
| `frontend` | Dashboard con el mapa del rebaño | React, Vite, Leaflet |

## Ejecución local

Requisitos: Node.js 20.19 o superior, PostgreSQL 17 con PostGIS y PlatformIO (para el firmware).

```bash
# Backend (copiar .env.example como .env y completar los datos de PostgreSQL)
cd backend
npm ci
npm run migrate   # crea la base de datos y el esquema
npm run seed      # carga la geocerca
npm run dev       # API en el puerto 3018

# Dashboard
cd frontend
npm ci
npm run dev
```

Firmware: copiar `firmware/estacion-base/include/secrets.example.h` como `secrets.h`, completar la red WiFi y la URL del backend, y cargar con `pio run -t upload` en cada carpeta de firmware.
