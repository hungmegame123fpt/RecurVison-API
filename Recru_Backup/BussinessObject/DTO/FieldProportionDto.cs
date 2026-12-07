using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BusinessObject.DTO
{
    public class FieldProportionDto
    {
        public int FieldId { get; set; }
        public string FieldName { get; set; } = "";
        public int Count { get; set; }
        public double Percent { get; set; } 
    }
}
