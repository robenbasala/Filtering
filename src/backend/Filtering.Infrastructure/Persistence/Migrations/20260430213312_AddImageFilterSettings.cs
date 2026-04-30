using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Filtering.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddImageFilterSettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ImageFilterSettings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    OrganizationId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PolicyId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeviceId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Mode = table.Column<int>(type: "int", nullable: false),
                    Enabled = table.Column<bool>(type: "bit", nullable: false),
                    NsfwThreshold = table.Column<double>(type: "float", nullable: false),
                    SkinSensitivity = table.Column<double>(type: "float", nullable: false),
                    PersonConfidence = table.Column<double>(type: "float", nullable: false),
                    BlurStrength = table.Column<int>(type: "int", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedBy = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UpdatedBy = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ImageFilterSettings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ImageFilterSettings_Devices_DeviceId",
                        column: x => x.DeviceId,
                        principalTable: "Devices",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ImageFilterSettings_Organizations_OrganizationId",
                        column: x => x.OrganizationId,
                        principalTable: "Organizations",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ImageFilterSettings_Policies_PolicyId",
                        column: x => x.PolicyId,
                        principalTable: "Policies",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ImageFilterSettings_DeviceId",
                table: "ImageFilterSettings",
                column: "DeviceId");

            migrationBuilder.CreateIndex(
                name: "IX_ImageFilterSettings_OrganizationId_PolicyId_DeviceId",
                table: "ImageFilterSettings",
                columns: new[] { "OrganizationId", "PolicyId", "DeviceId" });

            migrationBuilder.CreateIndex(
                name: "IX_ImageFilterSettings_PolicyId",
                table: "ImageFilterSettings",
                column: "PolicyId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ImageFilterSettings");
        }
    }
}
