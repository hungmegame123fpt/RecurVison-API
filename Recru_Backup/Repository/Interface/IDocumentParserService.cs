using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Repository.Interface
{
    public interface IDocumentParserService
    {
        Task<string> ConvertPdfToXmlAsync(Stream pdfStream);
        Task<string> ConvertDocxToXmlAsync(Stream docxStream);
    }
}
