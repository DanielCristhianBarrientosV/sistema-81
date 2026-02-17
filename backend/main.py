from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, BackgroundTasks # <--- AGREGADO
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models, schemas, crud, shutil, os
from database import engine, SessionLocal

# Crear tablas
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# --- 1. CONFIGURACIÓN DE CORS (El Pasaporte) ---
# Esto permite que tu página web (React) hable con este Backend
origins = [
    "http://localhost:3000", # Puerto por defecto de React
    "http://localhost:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. CONFIGURACIÓN DE IMÁGENES ---
# Decimos: "Todo lo que esté en la carpeta 'static' será accesible vía web"
app.mount("/static", StaticFiles(directory="static"), name="static")

# Dependencia de DB
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def enviar_notificacion_venta(email_admin: str, producto: str, cantidad: int):
    # Aquí iría la conexión real con Gmail (SMTP)
    # Por ahora, simulamos el envío para no trabarnos con contraseñas de Google hoy
    print(f"""
    📧 --- NUEVO CORREO ENVIADO ---
    PARA: {email_admin}
    ASUNTO: ¡Nueva Venta Realizada!
    CUERPO: Se han vendido {cantidad} unidades del producto '{producto}'.
    Revisa tu panel para ver el stock restante.
    --------------------------------
    """)

@app.get("/")
def read_root():
    return {"mensaje": "Sistema de Inventario Listo"}

# --- RUTAS DE PRODUCTOS ---

@app.post("/productos/", response_model=schemas.Producto)
def crear_producto(producto: schemas.ProductoCreate, db: Session = Depends(get_db)):
    return crud.create_producto(db=db, producto=producto)

@app.get("/productos/", response_model=list[schemas.Producto])
def leer_productos(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    productos = crud.get_productos(db, skip=skip, limit=limit)
    return productos

@app.get("/productos/{producto_id}", response_model=schemas.Producto)
def leer_producto(producto_id: int, db: Session = Depends(get_db)):
    db_producto = crud.get_producto(db, producto_id=producto_id)
    if db_producto is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return db_producto
# --- RUTA PARA REGISTRAR UNA VENTA ---
@app.post("/ventas/", response_model=schemas.Venta)
def registrar_venta(
    venta: schemas.VentaCreate, 
    background_tasks: BackgroundTasks, # <--- Inyectamos el sistema de tareas
    db: Session = Depends(get_db)
):
    try:
        # 1. Realizar la venta (restar stock)
        nueva_venta = crud.crear_venta(db=db, venta=venta)
        
        # 2. Obtener nombre del producto para el correo
        producto = crud.get_producto(db, nueva_venta.producto_id)
        
        # 3. Mandar correo en SEGUNDO PLANO (No hace esperar al usuario)
        background_tasks.add_task(
            enviar_notificacion_venta, 
            "dueño@miempresa.com", 
            producto.nombre, 
            venta.cantidad
        )
        
        return nueva_venta
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 3. RUTA ESPECIAL PARA SUBIR FOTOS ---
@app.post("/upload/")
async def upload_image(file: UploadFile = File(...)):
    # Definir dónde se guardará
    file_location = f"static/images/{file.filename}"
    
    # Guardar el archivo físicamente en tu PC
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Devolver la URL para que el Frontend la pueda usar
    return {"url": f"http://127.0.0.1:8000/{file_location}"}
# --- EN MAIN.PY (Agrega esto junto a las otras rutas de productos) ---
@app.put("/productos/{producto_id}", response_model=schemas.Producto)
def actualizar_producto(producto_id: int, producto: schemas.ProductoUpdate, db: Session = Depends(get_db)):
    db_producto = crud.update_producto(db, producto_id=producto_id, producto=producto)
    if db_producto is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return db_producto