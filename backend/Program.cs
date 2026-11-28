using DotNetEnv;
using Grapy.Api.Controllers;
using Grapy.Api.Data;
using Grapy.Api.Repositories;
using Grapy.Api.Services;
using Microsoft.EntityFrameworkCore;

// Carga el .env de la raíz del repositorio. Las variables ya definidas tienen prioridad.
Env.NoClobber().TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

// Acepta el formato de Npgsql o la URL postgresql:// que entrega Render.
var cadenaConexion = CadenaDeConexion.Normalizar(
    builder.Configuration.GetConnectionString("Default")
        ?? throw new InvalidOperationException(
            "Falta la cadena de conexión: define la variable de entorno ConnectionStrings__Default."
        )
);

builder.Services.AddDbContext<GrapyDbContext>(options =>
    options.UseNpgsql(cadenaConexion).UseSnakeCaseNamingConvention()
);
builder.Services.AddScoped<ICatalogoRepository, CatalogoRepository>();
builder.Services.AddScoped<ICatalogoService, CatalogoService>();
builder.Services.AddScoped<ILoteRepository, LoteRepository>();
builder.Services.AddScoped<ILoteService, LoteService>();
builder.Services.AddScoped<IIaRegistroRepository, IaRegistroRepository>();

builder
    .Services.AddControllers(ManejadorDeErrores.ConfigurarMensajes)
    .ConfigureApiBehaviorOptions(options =>
        options.InvalidModelStateResponseFactory = ManejadorDeErrores.CrearRespuestaDeValidacion
    );
builder.Services.AddProblemDetails(options =>
    options.CustomizeProblemDetails = ManejadorDeErrores.TraducirTitulo
);
builder.Services.AddExceptionHandler<ManejadorDeErrores>();
builder.Services.AddOpenApi();

builder.Services.AddHttpClient<IInterpretacionIaService, InterpretacionIaService>(cliente =>
    cliente.Timeout = TimeSpan.FromSeconds(30)
);

var app = builder.Build();

// Aplica las migraciones pendientes al arrancar: el plan gratis de Render no permite
// ejecutar comandos antes del despliegue.
using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<GrapyDbContext>().Database.Migrate();
}

app.UseExceptionHandler();
app.UseStatusCodePages();

// Frontend React compilado en wwwroot (solo existe en la imagen de Docker).
app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapControllers();

// Una ruta /api inexistente sigue siendo 404 con ProblemDetails, no la página de React.
app.MapFallback("/api/{**ruta}", () => Results.NotFound());

// Cualquier otra ruta (/lotes, /origen/{id}...) abre la app de React.
app.MapFallbackToFile("index.html");

app.Run();
