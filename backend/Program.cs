using DotNetEnv;
using Grapy.Api.Controllers;
using Grapy.Api.Data;
using Grapy.Api.Repositories;
using Grapy.Api.Services;
using Microsoft.EntityFrameworkCore;

// Carga el .env de la raíz del repositorio. Las variables ya definidas tienen prioridad.
Env.NoClobber().TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

var cadenaConexion = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException(
        "Falta la cadena de conexión: define la variable de entorno ConnectionStrings__Default."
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

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapControllers();

app.Run();
