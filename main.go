package main

import (
	"log"
	"net/http"
	"os"
	"strconv"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

type Product struct {
	ID          int    `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Image       string `json:"image"`
	Price       string `json:"price"`
}

type CompanyInfo struct {
	Partners     string `json:"partners"`
	TonsPerMonth string `json:"tons_per_month"`
	Experience   string `json:"experience"`
}

var products = []Product{
	{
		ID:          1,
		Name:        "Виноград",
		Description: "Свежий виноград высшего сорта из солнечных долин Таджикистана. Идеален для розничной продажи и переработки.",
		Image:       "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=800",
		Price:       "от 80 сомони/кг",
	},
	{
		ID:          2,
		Name:        "Арбузы",
		Description: "Сочные и сладкие арбузы, выращенные в плодородных землях Согдийской области. Оптовые поставки от 1 тонны.",
		Image:       "https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?w=800",
		Price:       "от 15 сомони/кг",
	},
	{
		ID:          3,
		Name:        "Дыни",
		Description: "Ароматные дыни сорта «Мирзачульская» — визитная карточка Центральной Азии. Экспортное качество.",
		Image:       "https://images.unsplash.com/photo-1568702846914-96b305d2ebb1?w=800",
		Price:       "от 25 сомони/кг",
	},
	{
		ID:          4,
		Name:        "Помидоры",
		Description: "Экологически чистые помидоры, выращенные без химикатов. Регулярные поставки круглый год.",
		Image:       "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800",
		Price:       "от 12 сомони/кг",
	},
	{
		ID:          5,
		Name:        "Огурцы",
		Description: "Хрустящие свежие огурцы из теплиц Худжанда. Идеальны для оптовых закупок ресторанов и магазинов.",
		Image:       "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=800",
		Price:       "от 10 сомони/кг",
	},
	{
		ID:          6,
		Name:        "Лимоны",
		Description: "Свежие лимоны с насыщенным вкусом и ароматом. Поставки напрямую от фермеров.",
		Image:       "https://images.unsplash.com/photo-1590502593747-42a996133562?w=800",
		Price:       "от 35 сомони/кг",
	},
}

var companyInfo = CompanyInfo{
	Partners:     "100+",
	TonsPerMonth: "1000+",
	Experience:   "15+",
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")
	{
		api.GET("/products", handleGetProducts)
		api.GET("/products/:id", handleGetProduct)
		api.GET("/info", handleGetInfo)
	}

	// Serve frontend static files in production
	if _, err := os.Stat("./frontend/dist"); err == nil {
		r.Static("/assets", "./frontend/dist/assets")
		r.StaticFile("/favicon.ico", "./frontend/dist/favicon.ico")
		r.NoRoute(func(c *gin.Context) {
			c.File("./frontend/dist/index.html")
		})
	}

	log.Printf("Server starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start server: ", err)
	}
}

func handleGetProducts(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"products": products,
	})
}

func handleGetProduct(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Некорректный ID"})
		return
	}

	for _, p := range products {
		if p.ID == id {
			c.JSON(http.StatusOK, p)
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Продукт не найден"})
}

func handleGetInfo(c *gin.Context) {
	c.JSON(http.StatusOK, companyInfo)
}
