using Npgsql;

namespace Grapy.Api.Data;

/// <summary>
/// Render entrega la base como URL (postgresql://usuario:clave@host:puerto/base),
/// pero Npgsql solo acepta el formato Host=...;Port=.... Aquí se convierte.
/// </summary>
public static class CadenaDeConexion
{
    private const int PuertoPorDefecto = 5432;

    /// <summary>Convierte una URL postgres:// o postgresql://. Cualquier otro valor se devuelve igual.</summary>
    public static string Normalizar(string cadena)
    {
        if (
            !cadena.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
            && !cadena.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase)
        )
        {
            return cadena;
        }

        var uri = new Uri(cadena);
        var credenciales = uri.UserInfo.Split(':', 2);

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : PuertoPorDefecto,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(credenciales[0]),
            Password = credenciales.Length > 1 ? Uri.UnescapeDataString(credenciales[1]) : null,
        };

        // Admite ?sslmode=require (o disable, prefer, verify-full...) al final de la URL.
        var sslMode = LeerParametro(uri.Query, "sslmode");
        if (sslMode is not null)
        {
            builder.SslMode = Enum.Parse<SslMode>(sslMode.Replace("-", ""), ignoreCase: true);
        }

        return builder.ConnectionString;
    }

    private static string? LeerParametro(string query, string nombre)
    {
        foreach (
            var parte in query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries)
        )
        {
            var claveValor = parte.Split('=', 2);
            if (claveValor[0].Equals(nombre, StringComparison.OrdinalIgnoreCase))
            {
                return claveValor.Length > 1 ? Uri.UnescapeDataString(claveValor[1]) : null;
            }
        }

        return null;
    }
}
