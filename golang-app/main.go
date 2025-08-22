package main

import (
	controllers "kpi_project_golang/controller"
	"kpi_project_golang/db"

	"github.com/gin-gonic/gin"
)

func main() {
	db.InitDB()

	r := gin.Default()

	r.POST("/register", controllers.Register)
	r.POST("/login", controllers.Login)
	r.GET("/profile", controllers.AuthMiddleware(), controllers.GetProfile)

	kpiAuth := r.Group("/kpis").Use(controllers.AuthMiddleware())
	kpiAuth.POST("/", controllers.AdminOnly(), controllers.CreateKPI)
	kpiAuth.PUT("/:id/assign", controllers.AdminOnly(), controllers.AssignKPI)
	kpiAuth.PUT("/:id/evaluate", controllers.AdminOnly(), controllers.EvaluateKPI)
	kpiAuth.GET("/", controllers.GetKPIs)

	r.Run(":8080")
}
