
from app.database.connection import engine

try:
    with engine.connect() as connection:
        print("UniBridge database connection successful!")

except Exception as error:
    print("Database connection failed:")
    print(error)
