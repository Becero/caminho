namespace CaminhoDaFe.Api.Models;

public class Reservation
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string PartnerId { get; set; } = "";
    public string PilgrimName { get; set; } = "";
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public DateOnly CheckInDate { get; set; }
    public int Nights { get; set; }
    public int Guests { get; set; }
    public string? Notes { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "BRL";
    public ReservationStatus Status { get; set; } = ReservationStatus.Pending;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public Payment? Payment { get; set; }
}
