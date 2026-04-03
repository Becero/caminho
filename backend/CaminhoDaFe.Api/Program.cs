using CaminhoDaFe.Api.Data;
using CaminhoDaFe.Api.Dtos;
using CaminhoDaFe.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});
builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection") ??
        "Data Source=caminhofe.db"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("frontend");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

static object MapPayment(Payment payment, Reservation? reservation = null)
{
    return new
    {
        id = payment.Id,
        reservationId = payment.ReservationId,
        provider = payment.Provider,
        providerReference = payment.ProviderReference,
        status = payment.Status,
        amount = payment.Amount,
        currency = payment.Currency,
        checkoutUrl = payment.CheckoutUrl,
        createdAtUtc = payment.CreatedAtUtc,
        paidAtUtc = payment.PaidAtUtc,
        reservationStatus = reservation?.Status
    };
}

static object MapReservation(Reservation reservation)
{
    return new
    {
        id = reservation.Id,
        partnerId = reservation.PartnerId,
        pilgrimName = reservation.PilgrimName,
        email = reservation.Email,
        phone = reservation.Phone,
        checkInDate = reservation.CheckInDate,
        nights = reservation.Nights,
        guests = reservation.Guests,
        notes = reservation.Notes,
        totalAmount = reservation.TotalAmount,
        currency = reservation.Currency,
        status = reservation.Status,
        createdAtUtc = reservation.CreatedAtUtc,
        payment = reservation.Payment is null ? null : MapPayment(reservation.Payment, reservation)
    };
}

app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/api/reviews/{partnerId}", async (string partnerId, AppDbContext db) =>
{
    var reviews = await db.Reviews
        .Where(r => r.PartnerId == partnerId && r.IsApproved)
        .OrderByDescending(r => r.CreatedAtUtc)
        .ToListAsync();

    return Results.Ok(reviews);
});

app.MapGet("/api/reviews/{partnerId}/summary", async (string partnerId, AppDbContext db) =>
{
    var query = db.Reviews.Where(r => r.PartnerId == partnerId && r.IsApproved);
    var count = await query.CountAsync();
    var average = count == 0 ? 0 : await query.AverageAsync(r => r.Rating);

    return Results.Ok(new
    {
        partnerId,
        totalReviews = count,
        averageRating = Math.Round(average, 2)
    });
});

app.MapPost("/api/reviews", async (CreateReviewRequest request, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(request.PartnerId) ||
        string.IsNullOrWhiteSpace(request.AuthorName) ||
        string.IsNullOrWhiteSpace(request.Comment) ||
        request.Rating < 1 ||
        request.Rating > 5)
    {
        return Results.BadRequest("Dados de avaliação inválidos.");
    }

    var review = new Review
    {
        PartnerId = request.PartnerId.Trim(),
        AuthorName = request.AuthorName.Trim(),
        Rating = request.Rating,
        Comment = request.Comment.Trim(),
        IsApproved = true,
        CreatedAtUtc = DateTime.UtcNow
    };

    db.Reviews.Add(review);
    await db.SaveChangesAsync();

    return Results.Created($"/api/reviews/{review.PartnerId}", review);
});

app.MapPost("/api/reservations", async (CreateReservationRequest request, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(request.PartnerId) ||
        string.IsNullOrWhiteSpace(request.PilgrimName) ||
        string.IsNullOrWhiteSpace(request.Email) ||
        request.CheckInDate == default ||
        request.Nights <= 0 ||
        request.Guests <= 0 ||
        request.TotalAmount <= 0)
    {
        return Results.BadRequest("Dados de reserva inválidos.");
    }

    var reservation = new Reservation
    {
        PartnerId = request.PartnerId.Trim(),
        PilgrimName = request.PilgrimName.Trim(),
        Email = request.Email.Trim(),
        Phone = request.Phone?.Trim(),
        CheckInDate = request.CheckInDate,
        Nights = request.Nights,
        Guests = request.Guests,
        Notes = request.Notes?.Trim(),
        TotalAmount = request.TotalAmount,
        Currency = "BRL",
        Status = ReservationStatus.Pending,
        CreatedAtUtc = DateTime.UtcNow
    };

    var payment = new Payment
    {
        Reservation = reservation,
        Provider = "mock",
        ProviderReference = $"MOCK-{Guid.NewGuid():N}",
        Status = PaymentStatus.Pending,
        Amount = request.TotalAmount,
        Currency = "BRL",
        CreatedAtUtc = DateTime.UtcNow
    };

    payment.CheckoutUrl = $"/pagamento-mock.html?paymentId={payment.Id}&reservationId={reservation.Id}";

    db.Reservations.Add(reservation);
    db.Payments.Add(payment);
    await db.SaveChangesAsync();

    reservation.Payment = payment;

    return Results.Created($"/api/reservations/{reservation.Id}", new
    {
        reservation = MapReservation(reservation),
        payment = MapPayment(payment, reservation)
    });
});

app.MapGet("/api/reservations/{id:guid}", async (Guid id, AppDbContext db) =>
{
    var reservation = await db.Reservations
        .Include(r => r.Payment)
        .FirstOrDefaultAsync(r => r.Id == id);

    if (reservation is null) return Results.NotFound();

    return Results.Ok(MapReservation(reservation));
});

app.MapGet("/api/payments/{id:guid}", async (Guid id, AppDbContext db) =>
{
    var payment = await db.Payments
        .Include(p => p.Reservation)
        .FirstOrDefaultAsync(p => p.Id == id);

    if (payment is null) return Results.NotFound();

    return Results.Ok(MapPayment(payment, payment.Reservation));
});

app.MapPost("/api/payments/{id:guid}/confirm", async (Guid id, ConfirmPaymentRequest request, AppDbContext db) =>
{
    var payment = await db.Payments
        .Include(p => p.Reservation)
        .FirstOrDefaultAsync(p => p.Id == id);

    if (payment is null) return Results.NotFound();

    payment.Status = PaymentStatus.Paid;
    payment.PaidAtUtc = DateTime.UtcNow;
    if (!string.IsNullOrWhiteSpace(request.ProviderReference))
    {
        payment.ProviderReference = request.ProviderReference.Trim();
    }

    payment.Reservation.Status = ReservationStatus.Confirmed;

    await db.SaveChangesAsync();
    return Results.Ok(MapPayment(payment, payment.Reservation));
});

app.MapPost("/api/payments/{id:guid}/fail", async (Guid id, AppDbContext db) =>
{
    var payment = await db.Payments
        .Include(p => p.Reservation)
        .FirstOrDefaultAsync(p => p.Id == id);

    if (payment is null) return Results.NotFound();

    payment.Status = PaymentStatus.Failed;
    payment.Reservation.Status = ReservationStatus.Pending;

    await db.SaveChangesAsync();
    return Results.Ok(MapPayment(payment, payment.Reservation));
});

app.Run();
