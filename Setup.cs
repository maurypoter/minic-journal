using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
[assembly: AssemblyTitle("Instalar MINIC Journal")]
[assembly: AssemblyProduct("MINIC Journal")]
[assembly: AssemblyVersion("1.1.0.0")]
class Setup {
 const string Name="MINIC Journal";
 static string Special(Environment.SpecialFolder f){return Environment.GetFolderPath(f);}
 static void Link(string dir,string exe) {
  dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
  string shortcut=Path.Combine(dir,Name+".lnk");
  if(File.Exists(shortcut)){
   dynamic previous=shell.CreateShortcut(shortcut);
   if(!String.Equals((string)previous.TargetPath,exe,StringComparison.OrdinalIgnoreCase)){
    var backup=Path.Combine(dir,Name+" (anterior).lnk");
    if(File.Exists(backup))backup=Path.Combine(dir,Name+" (anterior "+Guid.NewGuid()+").lnk");
    File.Move(shortcut,backup);
   }
  }
  dynamic link=shell.CreateShortcut(shortcut);
  link.TargetPath=exe; link.WorkingDirectory=Path.GetDirectoryName(exe);
  link.IconLocation=Path.Combine(link.WorkingDirectory,"resources","app","minic.ico");
  link.Save();
 }
 [STAThread] static int Main(string[] args){
  bool test=args.Length==1 && args[0]=="--qa";
  try{
   var root=test?Path.Combine(Path.GetTempPath(),"minic-"+Guid.NewGuid()):Path.Combine(Special(Environment.SpecialFolder.LocalApplicationData),"Programs",Name);
   if(!test && !(args.Length==1 && args[0]=="--install") && MessageBox.Show("Instalar MINIC Journal para este usuario y crear accesos en Inicio y el escritorio.\n\n"+root+"\n\nCierra el journal antes de continuar. Tus datos se guardan por separado.",Name,MessageBoxButtons.OKCancel,MessageBoxIcon.Information)!=DialogResult.OK)return 0;
   var dest=Path.Combine(root,"app-1.0.0");
   Directory.CreateDirectory(dest);
   using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("app.zip"))
   using(var zip=new ZipArchive(stream,ZipArchiveMode.Read)){
    foreach(var entry in zip.Entries){
     var p=Path.GetFullPath(Path.Combine(dest,entry.FullName));
     if(!p.StartsWith(dest+Path.DirectorySeparatorChar))throw new IOException();
     Directory.CreateDirectory(Path.GetDirectoryName(p));
     // Al actualizar desde la app, el journal tarda unos segundos en cerrarse: reintenta.
     for(int i=0;;i++){try{entry.ExtractToFile(p,true);break;}catch(IOException){if(i>=60)throw;System.Threading.Thread.Sleep(500);}}
    }
   }
   string exe=Path.Combine(dest,Name+".exe");
   Link(test?root:Special(Environment.SpecialFolder.DesktopDirectory),exe);
   if(test){Console.WriteLine(exe);return 0;}
   Link(Special(Environment.SpecialFolder.Programs),exe);
   Process.Start(exe);return 0;
  } catch(Exception ex){
   if(!test) MessageBox.Show("No se completó la instalación. Cierra MINIC Journal y vuelve a intentarlo.\n"+ex.Message,Name);
   return 1;
  }
 }
}
