namespace ERPSolution.Models
{
    public class Report
    {
        public int ReportId { get; set; }
        public string ReportName { get; set; }
        public string ReportDescription { get; set; }
        public bool Resolving { get; set; }
        public int? LocationId { get; set; }
    }
}
