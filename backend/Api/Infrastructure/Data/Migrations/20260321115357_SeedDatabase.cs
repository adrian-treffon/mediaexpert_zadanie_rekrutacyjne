using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Api.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedDatabase : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "Code", "Name", "Price" },
                values: new object[,]
                {
                    { 1, "P01", "Alpha Widget", 9.99m },
                    { 2, "P02", "Beta Gadget", 14.50m },
                    { 3, "P03", "Gamma Device", 29.95m },
                    { 4, "P04", "Delta Thing", 5.49m },
                    { 5, "P05", "Epsilon Item", 19.99m },
                    { 6, "P06", "Zeta Component", 3.75m },
                    { 7, "P07", "Eta Accessory", 7.20m }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValues: new object[] { 1, 2, 3, 4, 5, 6, 7 });
        }
    }
}
