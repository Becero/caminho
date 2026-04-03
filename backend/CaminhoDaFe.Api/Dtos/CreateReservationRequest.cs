namespace CaminhoDaFe.Api.Dtos;

public class CreateReservationRequest
{
    public string PartnerId { get; set; } = "";
    public string PilgrimName { get; set; } = "";
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public DateOnly CheckInDate { get; set; }
    public int Nights { get; set; }
    public int Guests { get; set; }
    public string? Notes { get; set; }
    public decimal TotalAmount { get; set; }
}
