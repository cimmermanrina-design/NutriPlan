using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace NutriPlan.Migrations
{
    /// <inheritdoc />
    public partial class ExtendCatalogAndVisitors : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ProductId",
                table: "DishIngredients",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Products",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Source = table.Column<string>(type: "text", nullable: false),
                    SourceProductId = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: false),
                    Brand = table.Column<string>(type: "text", nullable: false),
                    ImageUrl = table.Column<string>(type: "text", nullable: false),
                    CaloriesPer100g = table.Column<double>(type: "double precision", nullable: false),
                    ProteinsPer100g = table.Column<double>(type: "double precision", nullable: false),
                    FatsPer100g = table.Column<double>(type: "double precision", nullable: false),
                    CarbsPer100g = table.Column<double>(type: "double precision", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Products", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Visitors",
                columns: table => new
                {
                    OwnerKey = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Visitors", x => x.OwnerKey);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DishIngredients_ProductId",
                table: "DishIngredients",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_Products_Source_SourceProductId",
                table: "Products",
                columns: new[] { "Source", "SourceProductId" },
                unique: true);

            migrationBuilder.Sql("""
    INSERT INTO "Visitors" ("OwnerKey", "CreatedAt")
    SELECT "OwnerKey", MIN("CreatedAt")
    FROM "Dishes"
    GROUP BY "OwnerKey"
    ON CONFLICT ("OwnerKey") DO NOTHING;
    """);

            migrationBuilder.AddForeignKey(
                name: "FK_Dishes_Visitors_OwnerKey",
                table: "Dishes",
                column: "OwnerKey",
                principalTable: "Visitors",
                principalColumn: "OwnerKey",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_DishIngredients_Products_ProductId",
                table: "DishIngredients",
                column: "ProductId",
                principalTable: "Products",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Dishes_Visitors_OwnerKey",
                table: "Dishes");

            migrationBuilder.DropForeignKey(
                name: "FK_DishIngredients_Products_ProductId",
                table: "DishIngredients");

            migrationBuilder.DropTable(
                name: "Products");

            migrationBuilder.DropTable(
                name: "Visitors");

            migrationBuilder.DropIndex(
                name: "IX_DishIngredients_ProductId",
                table: "DishIngredients");

            migrationBuilder.DropColumn(
                name: "ProductId",
                table: "DishIngredients");
        }
    }
}
