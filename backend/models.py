from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base

class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, index=True)
    descripcion = Column(String, index=True)
    precio = Column(Float)
    stock = Column(Integer)
    imagen_url = Column(String, nullable=True)

    # Esto permite que el producto sepa cuáles son sus ventas
    ventas = relationship("Venta", back_populates="producto")

class Venta(Base):
    __tablename__ = "ventas"

    id = Column(Integer, primary_key=True, index=True)
    producto_id = Column(Integer, ForeignKey("productos.id"))
    cantidad = Column(Integer)
    fecha = Column(DateTime(timezone=True), server_default=func.now()) # Se guarda la fecha sola

    # Relación inversa
    producto = relationship("Producto", back_populates="ventas")