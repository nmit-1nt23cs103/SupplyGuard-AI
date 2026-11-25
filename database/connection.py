
import os
import mysql.connector

from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")


def get_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )


if __name__ == "__main__":
    try:
        connection = get_connection()

        if connection.is_connected():
            print("MySQL connection successful!")

            cursor = connection.cursor()
            cursor.execute("SELECT DATABASE()")

            print("Connected database:", cursor.fetchone()[0])

            cursor.execute("SELECT VERSION()")

            print("MySQL version:", cursor.fetchone()[0])

            cursor.close()
            connection.close()

            print("Connection closed successfully!")

    except mysql.connector.Error as error:
        print("Database connection failed:", error)
