using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Grapy.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(name: "lote_codigo_seq", maxValue: 9999L);

            migrationBuilder.CreateTable(
                name: "destinos",
                columns: table => new
                {
                    id = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValueSql: "gen_random_uuid()"
                    ),
                    nombre = table.Column<string>(type: "text", nullable: false),
                    tipo = table.Column<string>(type: "text", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_destinos", x => x.id);
                    table.CheckConstraint(
                        "ck_destinos_tipo",
                        "tipo IN ('tanque','prensa','barrica')"
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "productores",
                columns: table => new
                {
                    id = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValueSql: "gen_random_uuid()"
                    ),
                    nombre = table.Column<string>(type: "text", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_productores", x => x.id);
                }
            );

            migrationBuilder.CreateTable(
                name: "variedades",
                columns: table => new
                {
                    id = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValueSql: "gen_random_uuid()"
                    ),
                    nombre = table.Column<string>(type: "text", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_variedades", x => x.id);
                }
            );

            migrationBuilder.CreateTable(
                name: "lotes",
                columns: table => new
                {
                    id = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValueSql: "gen_random_uuid()"
                    ),
                    codigo = table.Column<string>(
                        type: "text",
                        nullable: false,
                        defaultValueSql: "'L-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('lote_codigo_seq')::text, 4, '0')"
                    ),
                    productor_id = table.Column<Guid>(type: "uuid", nullable: false),
                    variedad_id = table.Column<Guid>(type: "uuid", nullable: false),
                    zona = table.Column<string>(type: "text", nullable: false),
                    vinedo = table.Column<string>(type: "text", nullable: true),
                    peso_kg = table.Column<decimal>(
                        type: "numeric(10,2)",
                        precision: 10,
                        scale: 2,
                        nullable: false
                    ),
                    observaciones = table.Column<string>(type: "text", nullable: true),
                    origen_registro = table.Column<string>(type: "text", nullable: false),
                    fecha_recepcion = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_lotes", x => x.id);
                    table.CheckConstraint(
                        "ck_lotes_origen_registro",
                        "origen_registro IN ('Manual','IA')"
                    );
                    table.CheckConstraint("ck_lotes_peso_kg", "peso_kg > 0");
                    table.CheckConstraint(
                        "ck_lotes_zona",
                        "zona IN ('Uriondo','San Lorenzo','Valle de la Concepción')"
                    );
                    table.ForeignKey(
                        name: "fk_lotes_productores_productor_id",
                        column: x => x.productor_id,
                        principalTable: "productores",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_lotes_variedades_variedad_id",
                        column: x => x.variedad_id,
                        principalTable: "variedades",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "ia_registros",
                columns: table => new
                {
                    id = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValueSql: "gen_random_uuid()"
                    ),
                    texto_entrada = table.Column<string>(type: "text", nullable: false),
                    json_salida = table.Column<string>(type: "jsonb", nullable: true),
                    error = table.Column<string>(type: "text", nullable: true),
                    modelo = table.Column<string>(type: "text", nullable: false),
                    latencia_ms = table.Column<int>(type: "integer", nullable: false),
                    creado_en = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                    lote_id = table.Column<Guid>(type: "uuid", nullable: true),
                    campos_corregidos = table.Column<string[]>(type: "text[]", nullable: true),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_ia_registros", x => x.id);
                    table.CheckConstraint("ck_ia_registros_latencia_ms", "latencia_ms >= 0");
                    table.ForeignKey(
                        name: "fk_ia_registros_lotes_lote_id",
                        column: x => x.lote_id,
                        principalTable: "lotes",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "movimientos",
                columns: table => new
                {
                    id = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValueSql: "gen_random_uuid()"
                    ),
                    lote_id = table.Column<Guid>(type: "uuid", nullable: false),
                    origen_id = table.Column<Guid>(type: "uuid", nullable: true),
                    destino_id = table.Column<Guid>(type: "uuid", nullable: false),
                    kg = table.Column<decimal>(
                        type: "numeric(10,2)",
                        precision: 10,
                        scale: 2,
                        nullable: false
                    ),
                    fecha = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_movimientos", x => x.id);
                    table.CheckConstraint("ck_movimientos_kg", "kg > 0");
                    table.CheckConstraint(
                        "ck_movimientos_origen_destino",
                        "origen_id IS NULL OR origen_id <> destino_id"
                    );
                    table.ForeignKey(
                        name: "fk_movimientos_destinos_destino_id",
                        column: x => x.destino_id,
                        principalTable: "destinos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_movimientos_destinos_origen_id",
                        column: x => x.origen_id,
                        principalTable: "destinos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_movimientos_lotes_lote_id",
                        column: x => x.lote_id,
                        principalTable: "lotes",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.InsertData(
                table: "destinos",
                columns: new[] { "id", "nombre", "tipo" },
                values: new object[,]
                {
                    { new Guid("33333333-3333-4333-8333-000000000001"), "Tanque 1", "tanque" },
                    { new Guid("33333333-3333-4333-8333-000000000002"), "Tanque 2", "tanque" },
                    { new Guid("33333333-3333-4333-8333-000000000003"), "Tanque 3", "tanque" },
                    { new Guid("33333333-3333-4333-8333-000000000004"), "Prensa 1", "prensa" },
                    { new Guid("33333333-3333-4333-8333-000000000005"), "Barrica 1", "barrica" },
                }
            );

            migrationBuilder.InsertData(
                table: "productores",
                columns: new[] { "id", "nombre" },
                values: new object[,]
                {
                    { new Guid("11111111-1111-4111-8111-000000000001"), "Mario Vargas" },
                    { new Guid("11111111-1111-4111-8111-000000000002"), "Elena Tapia" },
                    { new Guid("11111111-1111-4111-8111-000000000003"), "Carlos Aramayo" },
                    { new Guid("11111111-1111-4111-8111-000000000004"), "Rosa Colque" },
                    { new Guid("11111111-1111-4111-8111-000000000005"), "Juan Rueda" },
                }
            );

            migrationBuilder.InsertData(
                table: "variedades",
                columns: new[] { "id", "nombre" },
                values: new object[,]
                {
                    { new Guid("22222222-2222-4222-8222-000000000001"), "Tannat" },
                    { new Guid("22222222-2222-4222-8222-000000000002"), "Cabernet Sauvignon" },
                    { new Guid("22222222-2222-4222-8222-000000000003"), "Malbec" },
                    { new Guid("22222222-2222-4222-8222-000000000004"), "Merlot" },
                    { new Guid("22222222-2222-4222-8222-000000000005"), "Syrah" },
                    { new Guid("22222222-2222-4222-8222-000000000006"), "Moscatel de Alejandría" },
                    { new Guid("22222222-2222-4222-8222-000000000007"), "Chardonnay" },
                    { new Guid("22222222-2222-4222-8222-000000000008"), "Sauvignon Blanc" },
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_destinos_nombre",
                table: "destinos",
                column: "nombre",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_ia_registros_lote_id",
                table: "ia_registros",
                column: "lote_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_lotes_codigo",
                table: "lotes",
                column: "codigo",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_lotes_fecha_recepcion",
                table: "lotes",
                column: "fecha_recepcion"
            );

            migrationBuilder.CreateIndex(
                name: "ix_lotes_productor_id",
                table: "lotes",
                column: "productor_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_lotes_variedad_id",
                table: "lotes",
                column: "variedad_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_movimientos_destino_id",
                table: "movimientos",
                column: "destino_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_movimientos_lote_id",
                table: "movimientos",
                column: "lote_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_movimientos_origen_id",
                table: "movimientos",
                column: "origen_id"
            );

            migrationBuilder.CreateIndex(
                name: "ux_movimientos_recepcion",
                table: "movimientos",
                column: "lote_id",
                unique: true,
                filter: "origen_id IS NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_productores_nombre",
                table: "productores",
                column: "nombre",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_variedades_nombre",
                table: "variedades",
                column: "nombre",
                unique: true
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "ia_registros");

            migrationBuilder.DropTable(name: "movimientos");

            migrationBuilder.DropTable(name: "destinos");

            migrationBuilder.DropTable(name: "lotes");

            migrationBuilder.DropTable(name: "productores");

            migrationBuilder.DropTable(name: "variedades");

            migrationBuilder.DropSequence(name: "lote_codigo_seq");
        }
    }
}
