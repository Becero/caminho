namespace CaminhoDaFe.Api.Dtos;

public class CreateReviewRequest
{
    public string PartnerId { get; set; } = "";
    public string AuthorName { get; set; } = "";
    public int Rating { get; set; }
    public string Comment { get; set; } = "";
}
