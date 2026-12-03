namespace ERPSolution.ViewModels
{
    public class ReportViewModel
    {
        public int ReportId { get; set; }
        public required string ReportName { get; set; }
        public required string ReportDescription { get; set; }
        public bool Resolving { get; set; }
        public string? LocationAddress { get; set; }
    }
}
