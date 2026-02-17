from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# URL de conexión: postgresql://usuario:contraseña@servidor/nombre_base_datos
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:danybarrientos007@localhost/inventario_db"

# Creamos el motor de conexión (El motor del coche)
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# Creamos la sesión (Para poder hablar con la base de datos)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base para crear los modelos (Las tablas)
Base = declarative_base()