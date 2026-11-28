using Grapy.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Grapy.Api.Data;

/// <summary>
/// Configuración copiada de docs/diagramas/base-de-datos.dbml. No se cambia sin avisar al equipo.
/// </summary>
public class GrapyDbContext(DbContextOptions<GrapyDbContext> options) : DbContext(options)
{
    private const string NuevoUuid = "gen_random_uuid()";
    private const string Ahora = "now()";

    public DbSet<Productor> Productores => Set<Productor>();
    public DbSet<Variedad> Variedades => Set<Variedad>();
    public DbSet<Destino> Destinos => Set<Destino>();
    public DbSet<Lote> Lotes => Set<Lote>();
    public DbSet<Movimiento> Movimientos => Set<Movimiento>();
    public DbSet<IaRegistro> IaRegistros => Set<IaRegistro>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasSequence<long>("lote_codigo_seq").HasMax(9999);

        modelBuilder.Entity<Productor>(e =>
        {
            e.ToTable("productores");
            e.Property(p => p.Id).HasDefaultValueSql(NuevoUuid);
            e.HasIndex(p => p.Nombre).IsUnique();
            e.HasData(DatosSemilla.Productores);
        });

        modelBuilder.Entity<Variedad>(e =>
        {
            e.ToTable("variedades");
            e.Property(v => v.Id).HasDefaultValueSql(NuevoUuid);
            e.HasIndex(v => v.Nombre).IsUnique();
            e.HasData(DatosSemilla.Variedades);
        });

        modelBuilder.Entity<Destino>(e =>
        {
            e.ToTable("destinos", t =>
                t.HasCheckConstraint("ck_destinos_tipo", "tipo IN ('tanque','prensa','barrica')")
            );
            e.Property(d => d.Id).HasDefaultValueSql(NuevoUuid);
            e.HasIndex(d => d.Nombre).IsUnique();
            e.HasData(DatosSemilla.Destinos);
        });

        modelBuilder.Entity<Lote>(e =>
        {
            var zonas = string.Join(",", Zonas.Todas.Select(z => $"'{z}'"));
            e.ToTable("lotes", t =>
            {
                t.HasCheckConstraint("ck_lotes_zona", $"zona IN ({zonas})");
                t.HasCheckConstraint("ck_lotes_peso_kg", "peso_kg > 0");
                t.HasCheckConstraint(
                    "ck_lotes_origen_registro",
                    "origen_registro IN ('Manual','IA')"
                );
            });
            e.Property(l => l.Id).HasDefaultValueSql(NuevoUuid);
            e.Property(l => l.Codigo)
                .ValueGeneratedOnAdd()
                .HasDefaultValueSql(
                    "'L-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('lote_codigo_seq')::text, 4, '0')"
                );
            e.HasIndex(l => l.Codigo).IsUnique();
            e.Property(l => l.PesoKg).HasPrecision(10, 2);
            e.Property(l => l.FechaRecepcion).HasDefaultValueSql(Ahora);
            e.HasIndex(l => l.FechaRecepcion);

            e.HasOne(l => l.Productor)
                .WithMany()
                .HasForeignKey(l => l.ProductorId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(l => l.Variedad)
                .WithMany()
                .HasForeignKey(l => l.VariedadId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Movimiento>(e =>
        {
            e.ToTable("movimientos", t =>
            {
                t.HasCheckConstraint("ck_movimientos_kg", "kg > 0");
                t.HasCheckConstraint(
                    "ck_movimientos_origen_destino",
                    "origen_id IS NULL OR origen_id <> destino_id"
                );
            });
            e.Property(m => m.Id).HasDefaultValueSql(NuevoUuid);
            e.Property(m => m.Kg).HasPrecision(10, 2);
            e.Property(m => m.Fecha).HasDefaultValueSql(Ahora);

            e.HasIndex(m => m.LoteId);
            // Un solo movimiento de recepción por lote.
            e.HasIndex(m => m.LoteId, "ux_movimientos_recepcion")
                .HasDatabaseName("ux_movimientos_recepcion")
                .IsUnique()
                .HasFilter("origen_id IS NULL");

            e.HasOne(m => m.Lote)
                .WithMany(l => l.Movimientos)
                .HasForeignKey(m => m.LoteId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(m => m.Origen)
                .WithMany()
                .HasForeignKey(m => m.OrigenId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(m => m.Destino)
                .WithMany()
                .HasForeignKey(m => m.DestinoId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<IaRegistro>(e =>
        {
            e.ToTable("ia_registros", t =>
                t.HasCheckConstraint("ck_ia_registros_latencia_ms", "latencia_ms >= 0")
            );
            e.Property(r => r.Id).HasDefaultValueSql(NuevoUuid);
            e.Property(r => r.JsonSalida).HasColumnType("jsonb");
            e.Property(r => r.CreadoEn).HasDefaultValueSql(Ahora);
            e.HasIndex(r => r.LoteId).IsUnique();

            e.HasOne(r => r.Lote)
                .WithOne()
                .HasForeignKey<IaRegistro>(r => r.LoteId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
