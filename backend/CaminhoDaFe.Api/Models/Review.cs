namespace CaminhoDaFe.Api.Models;

public class Review
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string PartnerId { get; set; } = "";
    public string AuthorName { get; set; } = "";
    public int Rating { get; set; }
    public string Comment { get; set; } = "";
    public bool IsApproved { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
