import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Divider,
  Button,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";

export default function EmptyTemplate() {
  return (
    <Box sx={{ p: 3 }}>
      <Paper
        sx={{
          p: 2,
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
          color: "white",
        }}
      >
        <Typography variant="h5">Boş Sayfa Şablonu</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{
            backgroundColor: "white",
            color: "#2196F3",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.8)",
            },
          }}
        >
          Yeni İçerik Ekle
        </Button>
      </Paper>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Şablon İçeriği
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Box
            sx={{
              p: 4,
              textAlign: "center",
              bgcolor: "#f5f5f5",
              borderRadius: 1,
            }}
          >
            <Typography variant="body1" paragraph>
              Bu bir boş sayfa şablonudur. Yeni bir sayfa oluşturmak için bu
              şablonu kullanabilirsiniz.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              İçeriğinizi buraya ekleyin.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
