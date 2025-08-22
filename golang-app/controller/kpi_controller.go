package controllers

import (
	"kpi_project_golang/db"
	"kpi_project_golang/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CreateKPI(c *gin.Context) {
	var kpi models.KPI
	if err := c.ShouldBindJSON(&kpi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	db.DB.Create(&kpi)
	c.JSON(http.StatusOK, kpi)
}

func AssignKPI(c *gin.Context) {
	id := c.Param("id")
	var input struct {
		AssignedTo uint `json:"assigned_to"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var kpi models.KPI
	db.DB.First(&kpi, id)
	kpi.AssignedTo = input.AssignedTo
	db.DB.Save(&kpi)
	c.JSON(http.StatusOK, kpi)
}

func GetKPIs(c *gin.Context) {
	var kpis []models.KPI
	db.DB.Find(&kpis)
	c.JSON(http.StatusOK, kpis)
}

func EvaluateKPI(c *gin.Context) {
	id := c.Param("id")
	var input struct {
		Status string  `json:"status"`
		Value  float64 `json:"value"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var kpi models.KPI
	db.DB.First(&kpi, id)
	if kpi.ID == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "KPI not found"})
		return
	}

	kpi.Status = input.Status
	kpi.Value = input.Value
	db.DB.Save(&kpi)

	c.JSON(http.StatusOK, kpi)
}
