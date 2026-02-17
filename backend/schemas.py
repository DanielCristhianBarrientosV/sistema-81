from pydantic import BaseModel
from typing import Optional

# ESTO ES EL FORMULARIO BASE (Lo que tienen todos los productos)
class ProductoBase(BaseModel):
    nombre: str
    descripcion: str
    precio: float
    stock: int
    imagen_url: Optional[str] = None

# ESTO ES PARA CREAR (Podríamos añadir validaciones extra aquí si quisiéramos)
class ProductoCreate(ProductoBase):
    pass

# ESTO ES PARA LEER (Lo que devolvemos al usuario)
class Producto(ProductoBase):
    id: int

    class Config:
        from_attributes = True
from datetime import datetime

# --- SCHEMAS DE VENTAS ---
class VentaBase(BaseModel):
    producto_id: int
    cantidad: int

class VentaCreate(VentaBase):
    pass

class Venta(VentaBase):
    id: int
    fecha: datetime

    class Config:
        from_attributes = True
# --- EN SCHEMAS.PY (Agrega esto al final) ---
class ProductoUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    precio: Optional[float] = None
    stock: Optional[int] = None
    imagen_url: Optional[str] = None