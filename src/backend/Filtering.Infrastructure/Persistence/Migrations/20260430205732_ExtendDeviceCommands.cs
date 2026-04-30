using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Filtering.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ExtendDeviceCommands : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "AcknowledgedAtUtc",
                table: "DeviceCommands",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeliveredAtUtc",
                table: "DeviceCommands",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Error",
                table: "DeviceCommands",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AcknowledgedAtUtc",
                table: "DeviceCommands");

            migrationBuilder.DropColumn(
                name: "DeliveredAtUtc",
                table: "DeviceCommands");

            migrationBuilder.DropColumn(
                name: "Error",
                table: "DeviceCommands");
        }
    }
}
