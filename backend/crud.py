from sqlalchemy.orm import Session
import models, schemas

# Función para obtener un producto por ID
def get_producto(db: Session, producto_id: int):
    return db.query(models.Producto).filter(models.Producto.id == producto_id).first()

# Función para obtener TODOS los productos
def get_productos(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Producto).offset(skip).limit(limit).all()

# Función para CREAR un producto nuevo
def create_producto(db: Session, producto: schemas.ProductoCreate):
    # 1. Convertimos el esquema (formulario) a modelo de base de datos
    db_producto = models.Producto(
        nombre=producto.nombre,
        descripcion=producto.descripcion,
        precio=producto.precio,
        stock=producto.stock,
        imagen_url=producto.imagen_url
    )
    # 2. Agregamos a la sesión (preparamos)
    db.add(db_producto)
    # 3. Guardamos los cambios (confirmamos)
    db.commit()
    # 4. Refrescamos para obtener el ID que se generó solo
    db.refresh(db_producto)
    return db_producto
def crear_venta(db: Session, venta: schemas.VentaCreate):
    # 1. Buscar el producto para ver si hay stock
    producto = db.query(models.Producto).filter(models.Producto.id == venta.producto_id).first()
    
    if not producto:
        return None # El producto no existe
    
    if producto.stock < venta.cantidad:
        raise Exception("No hay suficiente stock")

    # 2. Restar el stock
    producto.stock = producto.stock - venta.cantidad

    # 3. Crear el registro de venta
    db_venta = models.Venta(
        producto_id=venta.producto_id,
        cantidad=venta.cantidad
    )
    
    db.add(db_venta)
    db.commit()
    db.refresh(db_venta)
    return db_venta
# --- EN CRUD.PY (Agrega esto al final) ---
def update_producto(db: Session, producto_id: int, producto: schemas.ProductoUpdate):
    # 1. Buscar el producto
    db_producto = db.query(models.Producto).filter(models.Producto.id == producto_id).first()
    
    if not db_producto:
        return None
    
    # 2. Actualizar solo los campos que nos manden
    # (Si me mandan precio, actualizo precio. Si no, lo dejo igual)
    if producto.nombre is not None: db_producto.nombre = producto.nombre
    if producto.descripcion is not None: db_producto.descripcion = producto.descripcion
    if producto.precio is not None: db_producto.precio = producto.precio
    if producto.stock is not None: db_producto.stock = producto.stock
    if producto.imagen_url is not None: db_producto.imagen_url = producto.imagen_url

    # 3. Guardar cambios
    db.add(db_producto)
    db.commit()
    db.refresh(db_producto)
    return db_producto