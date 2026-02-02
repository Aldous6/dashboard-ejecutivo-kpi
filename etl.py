import json
import pandas as pd


def load_data(path: str) -> pd.DataFrame:
    return pd.read_csv(path, encoding="latin1")


def preprocess(df: pd.DataFrame) -> pd.DataFrame:
    df["Order Date"] = pd.to_datetime(df["Order Date"], dayfirst=True)
    df["Ship Date"] = pd.to_datetime(df["Ship Date"], dayfirst=True)
    df["Order Month"] = df["Order Date"].dt.to_period("M").dt.to_timestamp()
    df["Order Year"] = df["Order Date"].dt.year
    df["Order Quarter"] = df["Order Date"].dt.to_period("Q").astype(str)
    df["Ship Days"] = (df["Ship Date"] - df["Order Date"]).dt.days
    return df


def top_list(df: pd.DataFrame, group_col: str, limit: int = 10) -> list[dict]:
    grouped = (
        df.groupby(group_col, as_index=False)[["Sales", "Profit"]]
        .sum()
        .sort_values("Sales", ascending=False)
        .head(limit)
    )
    return [
        {
            group_col.lower().replace(" ", "_"): row[group_col],
            "sales": float(row["Sales"]),
            "profit": float(row["Profit"]),
        }
        for _, row in grouped.iterrows()
    ]


def build_payload(df: pd.DataFrame) -> dict:
    ventas_totales = float(df["Sales"].sum())
    ordenes = int(df["Order ID"].nunique())
    profit_total = float(df["Profit"].sum())
    cantidad_total = int(df["Quantity"].sum())
    clientes_unicos = int(df["Customer ID"].nunique())
    descuento_promedio = float(df["Discount"].mean())
    ticket_promedio = float(ventas_totales / ordenes) if ordenes else 0.0
    margen = float(profit_total / ventas_totales) if ventas_totales else 0.0
    dias_envio_promedio = float(df["Ship Days"].mean())

    monthly = (
        df.groupby("Order Month", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Order Month")
    )

    quarterly = (
        df.groupby("Order Quarter", as_index=False)[["Sales", "Profit"]]
        .sum()
        .sort_values("Order Quarter")
    )

    yearly = (
        df.groupby("Order Year", as_index=False)[["Sales", "Profit"]]
        .sum()
        .sort_values("Order Year")
    )

    by_category = (
        df.groupby("Category", as_index=False)[["Sales", "Profit"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )
    by_category["Margin"] = by_category["Profit"] / by_category["Sales"]

    by_region = (
        df.groupby("Region", as_index=False)[["Sales", "Profit"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )

    by_segment = (
        df.groupby("Segment", as_index=False)[["Sales", "Profit"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )

    ship_mode = (
        df.groupby("Ship Mode", as_index=False)["Order ID"]
        .nunique()
        .rename(columns={"Order ID": "Orders"})
        .sort_values("Orders", ascending=False)
    )

    payload = {
        "kpis": {
            "ventas_totales": ventas_totales,
            "ordenes": ordenes,
            "profit_total": profit_total,
            "margen": margen,
            "cantidad_total": cantidad_total,
            "clientes_unicos": clientes_unicos,
            "descuento_promedio": descuento_promedio,
            "ticket_promedio": ticket_promedio,
            "dias_envio_promedio": dias_envio_promedio,
        },
        "grafica": {
            "labels": monthly["Order Month"].dt.strftime("%B %Y").tolist(),
            "data": monthly["Sales"].astype(float).tolist(),
        },
        "monthly": {
            "labels": monthly["Order Month"].dt.strftime("%B %Y").tolist(),
            "sales": monthly["Sales"].astype(float).tolist(),
            "profit": monthly["Profit"].astype(float).tolist(),
            "quantity": monthly["Quantity"].astype(int).tolist(),
        },
        "quarterly": [
            {
                "quarter": row["Order Quarter"],
                "sales": float(row["Sales"]),
                "profit": float(row["Profit"]),
            }
            for _, row in quarterly.iterrows()
        ],
        "yearly": [
            {
                "year": int(row["Order Year"]),
                "sales": float(row["Sales"]),
                "profit": float(row["Profit"]),
            }
            for _, row in yearly.iterrows()
        ],
        "by_category": [
            {
                "category": row["Category"],
                "sales": float(row["Sales"]),
                "profit": float(row["Profit"]),
                "margin": float(row["Margin"]),
            }
            for _, row in by_category.iterrows()
        ],
        "by_region": [
            {
                "region": row["Region"],
                "sales": float(row["Sales"]),
                "profit": float(row["Profit"]),
            }
            for _, row in by_region.iterrows()
        ],
        "by_segment": [
            {
                "segment": row["Segment"],
                "sales": float(row["Sales"]),
                "profit": float(row["Profit"]),
            }
            for _, row in by_segment.iterrows()
        ],
        "ship_mode": [
            {
                "ship_mode": row["Ship Mode"],
                "orders": int(row["Orders"]),
            }
            for _, row in ship_mode.iterrows()
        ],
        "top_products": top_list(df, "Product Name", limit=10),
        "top_customers": top_list(df, "Customer Name", limit=10),
        "top_subcategories": top_list(df, "Sub-Category", limit=10),
    }

    return payload


def main() -> None:
    df = load_data("Superstore.csv")
    df = preprocess(df)
    payload = build_payload(df)

    with open("dashboard_data.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
