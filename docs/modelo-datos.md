# Modelo de datos

```mermaid
erDiagram
    USERS ||--o{ ORDERS : realiza
    CATEGORIES ||--o{ PRODUCTS : agrupa
    ORDERS ||--|{ ORDER_ITEMS : contiene
    PRODUCTS ||--o{ ORDER_ITEMS : "aparece en"

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role
        timestamp created_at
    }
    CATEGORIES {
        int id PK
        string name UK
    }
    PRODUCTS {
        int id PK
        string name
        string description
        int price
        int stock
        string image_url
        int category_id FK
    }
    ORDERS {
        int id PK
        int user_id FK
        string status
        string shipping_name
        string shipping_address
        string shipping_city
        string shipping_phone
        int total
        timestamp created_at
    }
    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        string product_name
        int quantity
        int unit_price
    }
```