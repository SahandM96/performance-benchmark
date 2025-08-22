package models

import (
	"time"
)

// User مدل کاربر را با فیلدهای مورد نیاز تعریف می‌کند.
type User struct {
	ID          uint      `gorm:"primaryKey"`
	Username    string    `gorm:"unique;not null"`
	Password    string    `gorm:"not null"`
	Role        string    `gorm:"not null"` // برای Role-Based Access Control
	ProfileInfo string    `gorm:"type:text"`
	CreatedAt   time.Time `gorm:"default:CURRENT_TIMESTAMP"`
}

// KPI مدل شاخص کلیدی عملکرد را تعریف می‌کند.
type KPI struct {
	ID          uint   `gorm:"primaryKey"`
	Name        string `gorm:"not null"`
	Description string
	AssignedTo  uint   // `foreignKey:UserID` در GORM برای ایجاد رابطه بین User و KPI استفاده می‌شود.
	Status      string `gorm:"not null"`
	Value       float64
	CreatedAt   time.Time `gorm:"default:CURRENT_TIMESTAMP"`
	UpdatedAt   time.Time `gorm:"default:CURRENT_TIMESTAMP"`
	// برای تعریف رابطه، می‌توان یک فیلد User اضافه کرد:
	// User models.User `gorm:"foreignKey:AssignedTo"`
}
