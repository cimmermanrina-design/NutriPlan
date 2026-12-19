using Microsoft.EntityFrameworkCore;
using NutriPlan.Models;

namespace NutriPlan.Data
{
    /// <summary>
    /// Контекст базы данных NutriPlan.
    /// </summary>
    public class NutriPlanDbContext : DbContext
    {
        public NutriPlanDbContext(
            DbContextOptions<NutriPlanDbContext> options)
            : base(options)
        {
        }

        public DbSet<Visitor> Visitors => Set<Visitor>();

        public DbSet<CatalogProduct> Products =>
            Set<CatalogProduct>();

        public DbSet<SavedDish> Dishes =>
            Set<SavedDish>();

        public DbSet<DishIngredient> DishIngredients =>
            Set<DishIngredient>();

        protected override void OnModelCreating(
            ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Названия таблиц
            modelBuilder.Entity<Visitor>()
                .ToTable("Visitors");

            modelBuilder.Entity<CatalogProduct>()
                .ToTable("Products");

            modelBuilder.Entity<SavedDish>()
                .ToTable("Dishes");

            modelBuilder.Entity<DishIngredient>()
                .ToTable("DishIngredients");

            // Первичный ключ посетителя
            modelBuilder.Entity<Visitor>()
                .HasKey(visitor => visitor.OwnerKey);

            modelBuilder.Entity<Visitor>()
                .Property(visitor => visitor.OwnerKey)
                .HasMaxLength(64)
                .IsRequired();

            // Уникальность продуктов
            modelBuilder.Entity<CatalogProduct>()
                .HasIndex(product => new
                {
                    product.Source,
                    product.SourceProductId
                })
                .IsUnique();

            modelBuilder.Entity<SavedDish>()
                .Property(dish => dish.OwnerKey)
                .HasMaxLength(64)
                .IsRequired();

            modelBuilder.Entity<SavedDish>()
                .HasIndex(dish => new
                {
                    dish.OwnerKey,
                    dish.CreatedAt
                });

            // Посетитель — блюда
            modelBuilder.Entity<SavedDish>()
                .HasOne(dish => dish.Visitor)
                .WithMany(visitor => visitor.Dishes)
                .HasForeignKey(dish => dish.OwnerKey)
                .OnDelete(DeleteBehavior.Cascade);

            // Блюдо — ингредиенты
            modelBuilder.Entity<DishIngredient>()
                .HasOne(ingredient => ingredient.Dish)
                .WithMany(dish => dish.Ingredients)
                .HasForeignKey(ingredient => ingredient.DishId)
                .OnDelete(DeleteBehavior.Cascade);

            // Продукт — ингредиенты
            modelBuilder.Entity<DishIngredient>()
                .HasOne(ingredient => ingredient.Product)
                .WithMany()
                .HasForeignKey(ingredient => ingredient.ProductId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}