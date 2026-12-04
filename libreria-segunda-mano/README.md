# El Anaquel — Librería Virtual de Segunda Mano

Aplicación web Full-Stack de librería especializada en libros usados, construida siguiendo la arquitectura modular cliente-servidor de referencia (`React + Vite + MUI` en el frontend y `Node.js + Express + SQL + bcryptjs + JWT` en el backend).

## Estructura del Proyecto

- `src/backend/`: API REST en Express 5 con autenticación JWT y cifrado `bcryptjs`, gestión CRUD de ejemplares usados, reservas con descuento transaccional de stock y soporte dual PostgreSQL (`pg`) / SQLite local (`node:sqlite`).
  - `db/dbproject.sql`: Esquema SQL relacional (`rol`, `users`, `libros`, `pedidos`, `pedido_detalles`, `login_log`) con roles `admin` y `cliente`.
  - `db/sembrar.js`: Script de siembra con usuarios de prueba y 14 libros clásicos y contemporáneos de segunda mano.
- `src/frontend/libreria-app/`: Aplicación React 19 con Material UI tematizada con paleta editorial sobria (`#F7F5F0`, `#FFFFFF`, `#2C2A29`, `#5C5855`, `#2D4A3E`, `#8C4A32`).

## Credenciales de Prueba (`sembrar.js`)

| Rol | Usuario | Correo | Contraseña |
| --- | --- | --- | --- |
| Librero (`admin`) | `librero` | `librero@elanaquel.co` | `librero123` |
| Cliente (`cliente`) | `cliente` | `cliente@elanaquel.co` | `cliente123` |

## Ejecución Local

```bash
# 1. Backend
cd src/backend
npm install
npm run sembrar
npm run dev

# 2. Frontend (en otra terminal)
cd src/frontend/libreria-app
npm install
npm run dev
```
