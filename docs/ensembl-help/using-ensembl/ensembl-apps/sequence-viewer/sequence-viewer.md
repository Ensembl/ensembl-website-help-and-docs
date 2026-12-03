---
slug: sequence-viewer
title: Sequence viewer
description: Information about using the Sequence viewer
---

# How to use the Sequence viewer to view and download individual sequences

Open Sequence viewer from the Ensembl navigation bar.

![](media/sequence-viewer-000.png)

Enter gene or transcript ID or genomic location in the search box and click _Find_. You can search for genes and features in genomes you have already selected with [Genome selector](https://www.ensembl.org/genome-selector).

![](media/sequence-viewer-001.png)


Use the right-hand panel to configure the sequence display:

Flanking Sequence adds bases upstream (5′) or downstream (3′). Enter the number of bases on each side and click Apply.

Orientation lets you display the reverse complement.

The Annotation key in the right-hand panel explains the colours used to highlight exons, introns, coding sequence and untranslated regions (UTRs). Mixed annotations mark regions classified differently across the selected transcripts of the same gene. For example, a region may be part of a coding exon in one transcript, an intron in another, or a UTR in a third.


![](media/sequence-viewer-002.png)


In the Transcripts list in the right hand panel, click _Show transcript sequence_ beside the transcript you want to inspect. For this example, we selected the MANE Select protein-coding transcript, ENST00000380152.8.

![](media/sequence-viewer-003.png)


Use the tabs above the sequence to switch views.

![](media/sequence-viewer-004.png)


Genomic: The genomic region spanned by the transcript, including exons and introns.\
cDNA: The spliced transcript sequence, including the 5′ and 3′ UTRs.\
CDS: The nucleotide sequence of the coding region.\
Protein: The translated amino acid sequence.

![](media/sequence-viewer-005.png)


To download sequences:

Click the _Download_ icon in the right hand action bar.

1. Choose FASTA or rich text format (RTF) from the format menu. Use FASTA with sequence analysis tools or RTF for visual inspection. To include highlighting in your RTF download, select the annotations you want to highlight on the sequence page before exporting. The RTF file preserves the highlighting shown on that page.
2. Select the sequences to include. The transcript download options include cDNA, coding sequence, amino acid sequence, 5′ and 3′ UTRs, exons, introns and genomic sequence.

![](media/sequence-viewer-006.png)
